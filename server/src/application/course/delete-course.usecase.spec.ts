import { Test, TestingModule } from '@nestjs/testing';
import { DeleteCourseUseCase } from './delete-course.usecase';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { Course } from '../../domain/course/course.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../../domain/reservation/reservation.repository';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { Session } from '../../domain/session/session.entity';
import { Schedule } from '../../domain/schedule/schedule.entity';

describe('DeleteCourseUseCase', () => {
  let useCase: DeleteCourseUseCase;
  let repository: jest.Mocked<CourseRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let scheduleRepository: jest.Mocked<ScheduleRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;

  const organizationId = 'org-1';
  const courseId = 'course-1';
  const existingCourse = Course.reconstitute({
    id: courseId,
    name: 'Name',
    description: 'Desc',
    categoryId: 'cat-1',
    storeId: 'store-1',
    capacity: 10,
    duration: 60,
    basePrice: 1000,
    organizationId: organizationId,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const createUserContext = (
    orgId: string,
    storeIds: string[] = ['store-1'],
    isOwner = false,
  ): UserContext => ({
    employeeId: 'emp-1',
    email: 'test@example.com',
    organizationId: orgId,
    storeIds,
    isOwner,
  });

  beforeEach(async () => {
    const mockRepository: Partial<CourseRepository> = {
      findById: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const mockReservationRepository: Partial<ReservationRepository> = {
      findAllByOrganizationId: jest.fn(),
    };

    const mockScheduleRepository: Partial<ScheduleRepository> = {
      findAllByOrganizationId: jest.fn(),
      delete: jest.fn(),
    };

    const mockSessionRepository: Partial<SessionRepository> = {
      findAllByOrganizationId: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteCourseUseCase,
        { provide: COURSE_REPOSITORY, useValue: mockRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
        { provide: RESERVATION_REPOSITORY, useValue: mockReservationRepository },
        { provide: SCHEDULE_REPOSITORY, useValue: mockScheduleRepository },
        { provide: SESSION_REPOSITORY, useValue: mockSessionRepository },
      ],
    }).compile();

    useCase = module.get<DeleteCourseUseCase>(DeleteCourseUseCase);
    repository = module.get(COURSE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    scheduleRepository = module.get(SCHEDULE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
  });

  it('should delete a course with related schedules and sessions', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    reservationRepository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const mockSession = Session.reconstitute({
      id: 'session-1',
      scheduleId: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startAt: new Date(),
      endAt: new Date(),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    sessionRepository.findAllByOrganizationId.mockResolvedValue([[mockSession], 1]);

    const mockSchedule = Schedule.reconstitute({
      id: 'schedule-1',
      courseId: courseId,
      storeId: 'store-1',
      organizationId: organizationId,
      startTime: '10:00',
      endTime: '11:00',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    scheduleRepository.findAllByOrganizationId.mockResolvedValue([[mockSchedule], 1]);

    await useCase.execute(courseId, user);

    expect(sessionRepository.delete).toHaveBeenCalledWith('session-1');
    expect(scheduleRepository.delete).toHaveBeenCalledWith('schedule-1');
    expect(repository.delete).toHaveBeenCalledWith(courseId);
  });

  it('should throw BadRequestException if reservations exist', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(existingCourse);
    reservationRepository.findAllByOrganizationId.mockResolvedValue([[], 1]);

    await expect(useCase.execute(courseId, user)).rejects.toThrow(BadRequestException);
    await expect(useCase.execute(courseId, user)).rejects.toThrow(
      'このメニューには予約が存在するため削除できません。先に予約を削除してください。',
    );
  });

  it('should throw NotFoundException if course not found', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(courseId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException if course belongs to different store', async () => {
    const user = createUserContext(organizationId, ['store-2']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-2']);
    repository.findById.mockResolvedValue(existingCourse);

    await expect(useCase.execute(courseId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException if storeIds is empty', async () => {
    const user = createUserContext(organizationId, []);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(existingCourse);

    await expect(useCase.execute(courseId, user)).rejects.toThrow(NotFoundException);
  });
});
