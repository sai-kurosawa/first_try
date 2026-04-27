import { Test, TestingModule } from '@nestjs/testing';
import { DeleteSessionUseCase } from './delete-session.usecase';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { Session } from '../../domain/session/session.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('DeleteSessionUseCase', () => {
  let useCase: DeleteSessionUseCase;
  let repository: jest.Mocked<SessionRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';
  const mockCourseId = 'course-123';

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
    const mockRepository: Partial<SessionRepository> = {
      findById: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteSessionUseCase,
        { provide: SESSION_REPOSITORY, useValue: mockRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
      ],
    }).compile();

    useCase = module.get<DeleteSessionUseCase>(DeleteSessionUseCase);
    repository = module.get(SESSION_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should delete a session', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const now = new Date();
    const startTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: startTime,
      endAt: endTime,
      isActive: true,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findById.mockResolvedValue(session);
    repository.delete.mockResolvedValue(undefined);

    await useCase.execute(session.id, user);

    expect(repository.findById).toHaveBeenCalledWith(session.id);
    expect(repository.delete).toHaveBeenCalledWith(session.id);
  });

  it('should throw NotFoundException when session not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', user)).rejects.toThrow(NotFoundException);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when session belongs to different organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const now = new Date();
    const startTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: 'other-org',
      startAt: startTime,
      endAt: endTime,
      isActive: true,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findById.mockResolvedValue(session);

    await expect(useCase.execute(session.id, user)).rejects.toThrow(ForbiddenException);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when session belongs to different store', async () => {
    const user = createUserContext(mockOrganizationId, ['store-other']);
    const now = new Date();
    const startTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: startTime,
      endAt: endTime,
      isActive: true,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-other']);
    repository.findById.mockResolvedValue(session);

    await expect(useCase.execute(session.id, user)).rejects.toThrow(NotFoundException);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when storeIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    const now = new Date();
    const startTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: mockStoreId,
      organizationId: mockOrganizationId,
      startAt: startTime,
      endAt: endTime,
      isActive: true,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);
    repository.findById.mockResolvedValue(session);

    await expect(useCase.execute(session.id, user)).rejects.toThrow(NotFoundException);
    expect(repository.delete).not.toHaveBeenCalled();
  });
});
