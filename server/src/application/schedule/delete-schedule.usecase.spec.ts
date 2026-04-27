import { Test, TestingModule } from '@nestjs/testing';
import { DeleteScheduleUseCase } from './delete-schedule.usecase';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../../domain/reservation/reservation.repository';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { Session } from '../../domain/session/session.entity';
import { NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('DeleteScheduleUseCase', () => {
  let useCase: DeleteScheduleUseCase;
  let scheduleRepository: jest.Mocked<ScheduleRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let reservationRepository: jest.Mocked<ReservationRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';

  const createUserContext = (
    organizationId: string,
    storeIds: string[] = [mockStoreId],
    isOwner = false,
  ): UserContext => ({
    employeeId: 'emp-1',
    email: 'test@example.com',
    organizationId,
    storeIds,
    isOwner,
  });

  beforeEach(async () => {
    const mockScheduleRepository: Partial<ScheduleRepository> = {
      findById: jest.fn(),
      delete: jest.fn(),
    };

    const mockSessionRepository: Partial<SessionRepository> = {
      findByScheduleId: jest.fn(),
      delete: jest.fn(),
    };

    const mockReservationRepository: Partial<ReservationRepository> = {
      findByScheduleId: jest.fn(),
      findBySessionId: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteScheduleUseCase,
        { provide: SCHEDULE_REPOSITORY, useValue: mockScheduleRepository },
        { provide: SESSION_REPOSITORY, useValue: mockSessionRepository },
        { provide: RESERVATION_REPOSITORY, useValue: mockReservationRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
      ],
    }).compile();

    useCase = module.get<DeleteScheduleUseCase>(DeleteScheduleUseCase);
    scheduleRepository = module.get(SCHEDULE_REPOSITORY);
    sessionRepository = module.get(SESSION_REPOSITORY);
    reservationRepository = module.get(RESERVATION_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should delete a schedule', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    reservationRepository.findByScheduleId.mockResolvedValue([]);
    sessionRepository.findByScheduleId.mockResolvedValue([]);
    scheduleRepository.delete.mockResolvedValue(undefined);

    await useCase.execute(schedule.id, user);

    expect(scheduleRepository.findById).toHaveBeenCalledWith(schedule.id);
    expect(reservationRepository.findByScheduleId).toHaveBeenCalledWith(schedule.id);
    expect(sessionRepository.findByScheduleId).toHaveBeenCalledWith(
      schedule.id,
      mockOrganizationId,
    );
    expect(scheduleRepository.delete).toHaveBeenCalledWith(schedule.id);
  });

  it('should throw NotFoundException when schedule not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.delete).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when schedule belongs to different organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: 'other-org',
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(schedule.id, user)).rejects.toThrow(ForbiddenException);
    expect(scheduleRepository.delete).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when schedule belongs to different store', async () => {
    const user = createUserContext(mockOrganizationId, ['store-other']);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-other']);
    scheduleRepository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(schedule.id, user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.delete).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    scheduleRepository.findById.mockResolvedValue(schedule);

    await expect(useCase.execute(schedule.id, user)).rejects.toThrow(NotFoundException);
    expect(scheduleRepository.delete).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when schedule has reservations', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    const mockReservation = {
      id: 'reservation-1',
      scheduleId: schedule.id,
    } as any;

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    reservationRepository.findByScheduleId.mockResolvedValue([mockReservation]);

    await expect(useCase.execute(schedule.id, user)).rejects.toThrow(BadRequestException);
    expect(scheduleRepository.delete).not.toHaveBeenCalled();
  });

  it('should delete sessions before deleting schedule', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const schedule = Schedule.create({
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startTime: '10:00',
      endTime: '11:00',
    });

    const startAt = new Date();
    const endAt = new Date(startAt.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: schedule.id,
      courseId: 'course-1',
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt,
      endAt,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    scheduleRepository.findById.mockResolvedValue(schedule);
    reservationRepository.findByScheduleId.mockResolvedValue([]);
    sessionRepository.findByScheduleId.mockResolvedValue([session]);
    reservationRepository.findBySessionId.mockResolvedValue([]);
    sessionRepository.delete.mockResolvedValue(undefined);
    scheduleRepository.delete.mockResolvedValue(undefined);

    await useCase.execute(schedule.id, user);

    expect(sessionRepository.delete).toHaveBeenCalledWith(session.id);
    expect(scheduleRepository.delete).toHaveBeenCalledWith(schedule.id);
  });
});
