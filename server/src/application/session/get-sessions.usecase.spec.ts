import { Test, TestingModule } from '@nestjs/testing';
import { GetSessionsUseCase } from './get-sessions.usecase';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { Session } from '../../domain/session/session.entity';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { ForbiddenException } from '@nestjs/common';

describe('GetSessionsUseCase', () => {
  let useCase: GetSessionsUseCase;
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
      findAllByOrganizationId: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetSessionsUseCase,
        { provide: SESSION_REPOSITORY, useValue: mockRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
      ],
    }).compile();

    useCase = module.get<GetSessionsUseCase>(GetSessionsUseCase);
    repository = module.get(SESSION_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should return all sessions for organization', async () => {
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
    repository.findAllByOrganizationId.mockResolvedValue([[session], 1]);

    const result = await useCase.execute(user);

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganizationId, {});
    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(result.items[0].id).toBe(session.id);
    expect(result.items[0].scheduleId).toBe(session.scheduleId);
  });

  it('should return empty array when no sessions found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const result = await useCase.execute(user);

    expect(result.items).toHaveLength(0);
    expect(result.total).toBe(0);
  });

  it('should filter sessions by storeIds', async () => {
    const user = createUserContext(mockOrganizationId, ['store-1']);
    const now = new Date();
    const startTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    const session = Session.create({
      scheduleId: 'schedule-1',
      courseId: mockCourseId,
      storeId: 'store-1',
      organizationId: mockOrganizationId,
      startAt: startTime,
      endAt: endTime,
      isActive: true,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    repository.findAllByOrganizationId.mockResolvedValue([[session], 1]);

    const result = await useCase.execute(user, {
      filter: { storeId: 'store-1' },
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      mockOrganizationId,
      expect.objectContaining({
        filter: expect.objectContaining({
          storeId: 'store-1',
        }),
      }),
    );
    expect(result.items).toHaveLength(1);
  });

  it('should throw ForbiddenException when filterStoreId is not accessible', async () => {
    const user = createUserContext(mockOrganizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);

    await expect(
      useCase.execute(user, {
        filter: { storeId: 'store-2' },
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException when effectiveStoreIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(
      useCase.execute(user, {
        filter: { storeId: 'store-1' },
      }),
    ).rejects.toThrow(ForbiddenException);
  });
});
