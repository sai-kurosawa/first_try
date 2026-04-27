import { Test, TestingModule } from '@nestjs/testing';
import { GetPublicSessionUseCase } from './get-public-session.usecase';
import {
  SESSION_REPOSITORY,
  SessionRepository,
  SessionWithDetails,
} from '../../domain/session/session.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../../domain/reservation/reservation.repository';
import { Session } from '../../domain/session/session.entity';
import { Course } from '../../domain/course/course.entity';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('GetPublicSessionUseCase', () => {
  let useCase: GetPublicSessionUseCase;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';
  const mockCourseId = 'course-123';
  const mockSessionId = 'session-123';
  const mockOrganizationCode = 'org-code';
  const mockStoreCode = 'store-code';

  const mockActiveCourseProps = {
    id: mockCourseId,
    name: 'コースA',
    description: 'テスト説明',
    categoryId: 'category-123',
    storeId: mockStoreId,
    organizationId: mockOrganizationId,
    capacity: 10,
    duration: 60,
    basePrice: 1000,
    isActive: true,
    validStartAt: undefined,
    validEndAt: undefined,
    acceptStartDays: undefined,
    acceptHours: undefined,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockSessionRepository: Partial<SessionRepository> = {
      findByIdWithDetails: jest.fn(),
    };

    const mockCourseRepository: Partial<CourseRepository> = {
      findById: jest.fn(),
    };

    const mockReservationRepository: Partial<ReservationRepository> = {
      countBySessionIds: jest.fn().mockResolvedValue(new Map()),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: mockStoreId,
      code: mockStoreCode,
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicSessionUseCase,
        { provide: SESSION_REPOSITORY, useValue: mockSessionRepository },
        { provide: COURSE_REPOSITORY, useValue: mockCourseRepository },
        { provide: RESERVATION_REPOSITORY, useValue: mockReservationRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicSessionUseCase>(GetPublicSessionUseCase);
    sessionRepository = module.get(SESSION_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
  });

  it('should return public session successfully', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const course = Course.reconstitute(mockActiveCourseProps);

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(course);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 0]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(sessionRepository.findByIdWithDetails).toHaveBeenCalledWith(mockSessionId);
    expect(courseRepository.findById).toHaveBeenCalledWith(mockCourseId);
    expect(reservationRepository.countBySessionIds).toHaveBeenCalledWith([mockSessionId]);
    expect(result.id).toBe(session.id);
    expect(result.courseName).toBe('コースA');
    expect(result.storeName).toBe('店舗A');
    expect(result.currentParticipantCount).toBe(0);
    expect(result.isReservable).toBe(true);
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute(mockSessionId, 'non-existent', mockStoreCode)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const inactiveOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findByCode.mockResolvedValue(inactiveOrganization);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw NotFoundException when store not found', async () => {
    storeRepository.findByCode.mockResolvedValue(null);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, 'non-existent'),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when store is inactive', async () => {
    const inactiveStore = Store.reconstitute({
      id: mockStoreId,
      code: mockStoreCode,
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeRepository.findByCode.mockResolvedValue(inactiveStore);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when session not found', async () => {
    sessionRepository.findByIdWithDetails.mockResolvedValue(null);

    await expect(
      useCase.execute('non-existent', mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when session belongs to different store', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: 'different-store-id',
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: 'different-store-id',
    };

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when session belongs to different organization', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: 'different-org-id',
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when session is inactive', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: false,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when course not found', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when course is inactive', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const inactiveCourse = Course.reconstitute({
      ...mockActiveCourseProps,
      isActive: false,
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(inactiveCourse);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when course validStartAt is in the future', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const futurePublishCourse = Course.reconstitute({
      ...mockActiveCourseProps,
      validStartAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(futurePublishCourse);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when course validEndAt is in the past', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const pastPublishCourse = Course.reconstitute({
      ...mockActiveCourseProps,
      validEndAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(pastPublishCourse);

    await expect(
      useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode),
    ).rejects.toThrow(NotFoundException);
  });

  it('should set isReservable=false when capacity is full', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const course = Course.reconstitute(mockActiveCourseProps);

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(course);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 10]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.currentParticipantCount).toBe(10);
    expect(result.capacity).toBe(10);
    expect(result.isReservable).toBe(false);
  });

  it('should set isReservable=false when capacity is exceeded', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const course = Course.reconstitute(mockActiveCourseProps);

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(course);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 12]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.currentParticipantCount).toBe(12);
    expect(result.capacity).toBe(10);
    expect(result.isReservable).toBe(false);
  });

  it('should set isReservable=false when before acceptStartDays', async () => {
    const now = new Date();
    // 予約枠開始が7日後、acceptStartDays=5の場合、予約開始日は2日後（まだ開始前）
    const futureStartTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const courseWithAcceptStartDays = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptStartDays: 5,
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(courseWithAcceptStartDays);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 0]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.isReservable).toBe(false);
  });

  it('should set isReservable=false when after acceptHours deadline', async () => {
    const now = new Date();
    // 予約枠開始が23時間後、acceptHours=24の場合、締切を過ぎている
    const futureStartTime = new Date(now.getTime() + 23 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const courseWithAcceptHours = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptHours: 24,
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(courseWithAcceptHours);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 0]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.isReservable).toBe(false);
  });

  it('should set isReservable=true when within acceptStartDays and acceptHours', async () => {
    const now = new Date();
    // 予約枠開始が10日後、acceptStartDays=11の場合、予約開始日は1日前（OK）
    // かつ25時間後、acceptHours=24の場合、24時間前以内（OK）
    const futureStartTime = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const courseWithAcceptRules = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptStartDays: 11,
      acceptHours: 24,
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(courseWithAcceptRules);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 0]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.isReservable).toBe(true);
  });

  it('should set isReservable=true when acceptStartDays is exactly on the boundary', async () => {
    const now = new Date();
    // 予約枠開始が5日後、acceptStartDays=5の場合、予約開始日は今日（境界値）
    const futureStartTime = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
    futureStartTime.setHours(0, 0, 0, 0);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const courseWithAcceptStartDays = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptStartDays: 5,
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(courseWithAcceptStartDays);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 0]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.isReservable).toBe(true);
  });

  it('should set isReservable=true when acceptHours is exactly on the boundary', async () => {
    // テスト実行中の時間経過を考慮して、少し前の時刻を基準にする
    // 実装内でnew Date()が呼ばれるため、テスト実行中に時間が経過する可能性がある
    // CI環境では実行が遅い場合があるため、十分なバッファを設ける
    // 境界値テストなので、締切時刻の少し前（2秒前）の時刻を使う
    const baseTime = new Date();
    const bufferMs = 2000; // テスト実行中の時間経過を考慮したバッファ（CI環境を考慮して大きめに設定）
    // 予約枠開始が24時間後、acceptHours=24の場合、締切は今（境界値）
    // 締切時刻 = futureStartTime - 24時間 = baseTime + bufferMs
    // つまり、futureStartTime = baseTime + 24時間 + bufferMs
    const futureStartTime = new Date(baseTime.getTime() + 24 * 60 * 60 * 1000 + bufferMs);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const courseWithAcceptHours = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptHours: 24,
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(courseWithAcceptHours);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 0]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.isReservable).toBe(true);
  });

  it('should handle acceptStartDays when it is null', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const course = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptStartDays: undefined,
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(course);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 0]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.isReservable).toBe(true);
  });

  it('should handle acceptHours when it is null', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const course = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptHours: undefined,
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(course);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 0]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.isReservable).toBe(true);
  });

  it('should include currentParticipantCount in response', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const course = Course.reconstitute(mockActiveCourseProps);

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(course);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 5]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.currentParticipantCount).toBe(5);
    expect(result.isReservable).toBe(true);
  });

  it('should handle course with validStartAt and validEndAt both set', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const sessionWithDetails: SessionWithDetails = {
      session,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: mockStoreId,
    };

    const course = Course.reconstitute({
      ...mockActiveCourseProps,
      validStartAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      validEndAt: new Date(now.getTime() + 48 * 60 * 60 * 1000),
    });

    sessionRepository.findByIdWithDetails.mockResolvedValue(sessionWithDetails);
    courseRepository.findById.mockResolvedValue(course);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[mockSessionId, 0]]));

    const result = await useCase.execute(mockSessionId, mockOrganizationCode, mockStoreCode);

    expect(result.isReservable).toBe(true);
  });
});
