import { Test, TestingModule } from '@nestjs/testing';
import { GetPublicSessionsUseCase } from './get-public-sessions.usecase';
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
import { GetSessionsQueryDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('GetPublicSessionsUseCase', () => {
  let useCase: GetPublicSessionsUseCase;
  let repository: jest.Mocked<SessionRepository>;
  let courseRepository: jest.Mocked<CourseRepository>;
  let reservationRepository: jest.Mocked<ReservationRepository>;

  const mockOrganizationId = 'org-123';
  const mockCourseId = 'course-123';
  const mockStoreId = 'store-123';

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
    publishStartDate: undefined,
    publishEndDate: undefined,
    acceptStartDays: undefined,
    acceptHours: undefined,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const mockActiveCourse = Course.reconstitute(mockActiveCourseProps);

  beforeEach(async () => {
    const mockRepository: Partial<SessionRepository> = {
      findAllWithDetails: jest.fn(),
    };

    const mockCourseRepository: Partial<CourseRepository> = {
      findById: jest.fn(),
    };

    const mockReservationRepository: Partial<ReservationRepository> = {
      countBySessionId: jest.fn().mockResolvedValue(0),
      countBySessionIds: jest.fn().mockResolvedValue(new Map()),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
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
        GetPublicSessionsUseCase,
        { provide: SESSION_REPOSITORY, useValue: mockRepository },
        { provide: COURSE_REPOSITORY, useValue: mockCourseRepository },
        { provide: RESERVATION_REPOSITORY, useValue: mockReservationRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicSessionsUseCase>(GetPublicSessionsUseCase);
    repository = module.get(SESSION_REPOSITORY);
    courseRepository = module.get(COURSE_REPOSITORY);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
  });

  it('should return public sessions without filters', async () => {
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
      storeId: 'store-1',
    };

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(mockActiveCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[session.id, 0]]));

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(repository.findAllWithDetails).toHaveBeenCalledWith(mockOrganizationId, {
      storeId: mockStoreId,
      startTimeAfter: expect.any(Date),
      startTimeBefore: expect.any(Date),
    });
    expect(courseRepository.findById).toHaveBeenCalledWith(mockCourseId);
    expect(reservationRepository.countBySessionIds).toHaveBeenCalledWith([session.id]);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(session.id);
    expect(result[0].courseName).toBe('コースA');
    expect(result[0].currentParticipantCount).toBe(0);
    expect(result[0].isReservable).toBe(true);
  });

  it('should filter sessions by scheduleId', async () => {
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
      storeId: 'store-1',
    };

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(mockActiveCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[session.id, 0]]));

    const query: GetSessionsQueryDto = { scheduleId: 'schedule-1' };
    const result = await useCase.execute('org-code', 'store-code', query);

    expect(repository.findAllWithDetails).toHaveBeenCalledWith(mockOrganizationId, {
      scheduleId: 'schedule-1',
      storeId: mockStoreId,
      startTimeAfter: expect.any(Date),
      startTimeBefore: expect.any(Date),
    });
    expect(courseRepository.findById).toHaveBeenCalledWith(mockCourseId);
    expect(result).toHaveLength(1);
    expect(result[0].isReservable).toBe(true);
  });

  it('should filter sessions by courseId', async () => {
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
      storeId: 'store-1',
    };

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(mockActiveCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[session.id, 0]]));

    const query: GetSessionsQueryDto = { courseId: 'course-1' };
    const result = await useCase.execute('org-code', 'store-code', query);

    expect(repository.findAllWithDetails).toHaveBeenCalledWith(mockOrganizationId, {
      courseId: 'course-1',
      storeId: mockStoreId,
      startTimeAfter: expect.any(Date),
      startTimeBefore: expect.any(Date),
    });
    expect(courseRepository.findById).toHaveBeenCalledWith(mockCourseId);
    expect(result).toHaveLength(1);
    expect(result[0].isReservable).toBe(true);
  });

  it('should filter out cancelled sessions', async () => {
    const now = new Date();
    const futureStartTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000);

    const activeSession = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: true,
    });

    const cancelledSession = Session.create({
      scheduleId: 'schedule-2',
      courseId: 'course-2',
      storeId: 'store-2',
      organizationId: mockOrganizationId,
      startAt: futureStartTime,
      endAt: futureEndTime,
      isActive: false,
    });

    const activeWithDetails: SessionWithDetails = {
      session: activeSession,
      courseName: 'コースA',
      courseId: mockCourseId,
      storeName: '店舗A',
      storeId: 'store-1',
    };
    const cancelledWithDetails: SessionWithDetails = {
      session: cancelledSession,
      courseName: 'コースB',
      courseId: 'course-2',
      storeName: '店舗B',
      storeId: 'store-2',
    };

    repository.findAllWithDetails.mockResolvedValue([activeWithDetails, cancelledWithDetails]);
    courseRepository.findById.mockResolvedValue(mockActiveCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[activeSession.id, 0]]));

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(activeSession.id);
    expect(result[0].currentParticipantCount).toBe(0);
  });

  it('should return empty array when no sessions found', async () => {
    repository.findAllWithDetails.mockResolvedValue([]);

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(0);
  });

  it('should filter out sessions with inactive course', async () => {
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
      storeId: 'store-1',
    };

    const inactiveCourse = Course.reconstitute({
      ...mockActiveCourseProps,
      isActive: false,
    });

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(inactiveCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map());

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(0);
  });

  it('should filter out sessions with course publishStartDate in the future', async () => {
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
      storeId: 'store-1',
    };

    const futurePublishCourse = Course.reconstitute({
      ...mockActiveCourseProps,
      validStartAt: new Date(now.getTime() + 24 * 60 * 60 * 1000), // 1日後
    });

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(futurePublishCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map());

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(0);
  });

  it('should filter out sessions with course publishEndDate in the past', async () => {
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
      storeId: 'store-1',
    };

    const pastPublishCourse = Course.reconstitute({
      ...mockActiveCourseProps,
      validEndAt: new Date(now.getTime() - 24 * 60 * 60 * 1000), // 1日前
    });

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(pastPublishCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map());

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(0);
  });

  it('should include sessions before acceptStartDays with isReservable=false', async () => {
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
      storeId: 'store-1',
    };

    const courseWithAcceptStartDays = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptStartDays: 5, // 5日前から予約可能
    });

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(courseWithAcceptStartDays);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[session.id, 0]]));

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(session.id);
    expect(result[0].isReservable).toBe(false); // 予約受付開始前なので false
  });

  it('should include sessions after acceptHours deadline with isReservable=false', async () => {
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
      storeId: 'store-1',
    };

    const courseWithAcceptHours = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptHours: 24, // 24時間前まで予約可能
    });

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(courseWithAcceptHours);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[session.id, 0]]));

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(session.id);
    expect(result[0].isReservable).toBe(false); // 予約締切を過ぎているので false
  });

  it('should include sessions within acceptStartDays and acceptHours', async () => {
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
      storeId: 'store-1',
    };

    const courseWithAcceptRules = Course.reconstitute({
      ...mockActiveCourseProps,
      acceptStartDays: 11, // 11日前から予約可能（10日後の予約枠の場合、1日前から）
      acceptHours: 24, // 24時間前まで予約可能
    });

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(courseWithAcceptRules);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[session.id, 0]]));

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(session.id);
    expect(result[0].currentParticipantCount).toBe(0);
    expect(result[0].isReservable).toBe(true);
  });

  it('should filter out sessions when course not found', async () => {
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
      storeId: 'store-1',
    };

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(null);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map());

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(0);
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
      storeId: 'store-1',
    };

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(mockActiveCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[session.id, 5]])); // 5人の参加者

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(reservationRepository.countBySessionIds).toHaveBeenCalledWith([session.id]);
    expect(result).toHaveLength(1);
    expect(result[0].currentParticipantCount).toBe(5);
    expect(result[0].isReservable).toBe(true); // 定員20、参加者5なので予約可能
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
      storeId: 'store-1',
    };

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(mockActiveCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[session.id, 10]])); // 定員いっぱい

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(1);
    expect(result[0].currentParticipantCount).toBe(10);
    expect(result[0].capacity).toBe(10);
    expect(result[0].isReservable).toBe(false); // 定員 <= 参加人数なので false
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
      storeId: 'store-1',
    };

    repository.findAllWithDetails.mockResolvedValue([sessionWithDetails]);
    courseRepository.findById.mockResolvedValue(mockActiveCourse);
    reservationRepository.countBySessionIds.mockResolvedValue(new Map([[session.id, 12]])); // 定員超過

    const result = await useCase.execute('org-code', 'store-code', {});

    expect(result).toHaveLength(1);
    expect(result[0].currentParticipantCount).toBe(12);
    expect(result[0].capacity).toBe(10);
    expect(result[0].isReservable).toBe(false); // 定員 < 参加人数なので false
  });

  it('should throw NotFoundException when organization not found', async () => {
    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicSessionsUseCase,
        { provide: SESSION_REPOSITORY, useValue: repository },
        { provide: COURSE_REPOSITORY, useValue: courseRepository },
        { provide: RESERVATION_REPOSITORY, useValue: reservationRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: {} as any },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicSessionsUseCase>(GetPublicSessionsUseCase);

    await expect(useCaseInstance.execute('non-existent', 'store-code', {})).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const inactiveOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(inactiveOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicSessionsUseCase,
        { provide: SESSION_REPOSITORY, useValue: repository },
        { provide: COURSE_REPOSITORY, useValue: courseRepository },
        { provide: RESERVATION_REPOSITORY, useValue: reservationRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: {} as any },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicSessionsUseCase>(GetPublicSessionsUseCase);

    await expect(useCaseInstance.execute('org-code', 'store-code', {})).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw NotFoundException when store not found', async () => {
    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(
        Organization.reconstitute({
          id: mockOrganizationId,
          code: 'org-code',
          name: 'Test Org',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicSessionsUseCase,
        { provide: SESSION_REPOSITORY, useValue: repository },
        { provide: COURSE_REPOSITORY, useValue: courseRepository },
        { provide: RESERVATION_REPOSITORY, useValue: reservationRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicSessionsUseCase>(GetPublicSessionsUseCase);

    await expect(useCaseInstance.execute('org-code', 'non-existent', {})).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when store is inactive', async () => {
    const inactiveStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(
        Organization.reconstitute({
          id: mockOrganizationId,
          code: 'org-code',
          name: 'Test Org',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(inactiveStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicSessionsUseCase,
        { provide: SESSION_REPOSITORY, useValue: repository },
        { provide: COURSE_REPOSITORY, useValue: courseRepository },
        { provide: RESERVATION_REPOSITORY, useValue: reservationRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicSessionsUseCase>(GetPublicSessionsUseCase);

    await expect(useCaseInstance.execute('org-code', 'store-code', {})).rejects.toThrow(
      NotFoundException,
    );
  });
});
