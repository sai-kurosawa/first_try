import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, NotFoundException, ForbiddenException } from '@nestjs/common';
import { StoreGuard } from './store.guard';
import { STORE_REPOSITORY } from '@domain/store/store.repository';
import { Store } from '@domain/store/store.entity';
import { Organization } from '@domain/organization/organization.entity';
import { RequestWithOrganization } from './organization.guard';

describe('StoreGuard', () => {
  let guard: StoreGuard;
  let storeRepository: any;

  const mockOrganization = Organization.reconstitute({
    id: 'org-1',
    code: 'org-code',
    name: 'Test Org',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const mockStore = Store.reconstitute({
    id: 'store-1',
    code: 'store-code',
    name: 'Test Store',
    organizationId: 'org-1',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const mockInactiveStore = Store.reconstitute({
    id: 'store-2',
    code: 'store-inactive',
    name: 'Inactive Store',
    organizationId: 'org-1',
    isActive: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  beforeEach(async () => {
    storeRepository = {
      findByCode: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StoreGuard,
        {
          provide: STORE_REPOSITORY,
          useValue: storeRepository,
        },
      ],
    }).compile();

    guard = module.get<StoreGuard>(StoreGuard);
  });

  function createMockExecutionContext(
    params: Record<string, string> = {},
    organization?: Organization,
    user?: {
      employeeId: string;
      email: string;
      organizationId: string;
      storeIds: string[];
      isOwner: boolean;
    },
  ): ExecutionContext {
    const request = {
      params,
      user,
      organization,
    };
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;
  }

  describe('canActivate', () => {
    it('should allow access when store exists and is active', async () => {
      storeRepository.findByCode.mockResolvedValue(mockStore);

      const context = createMockExecutionContext({ storeCode: 'store-code' }, mockOrganization, {
        employeeId: 'emp-1',
        email: 'test@example.com',
        organizationId: 'org-1',
        storeIds: ['store-1'],
        isOwner: false,
      });

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(storeRepository.findByCode).toHaveBeenCalledWith('store-code', 'org-1');
    });

    it('should throw NotFoundException when storeCode is missing', async () => {
      const context = createMockExecutionContext({}, mockOrganization, {
        employeeId: 'emp-1',
        email: 'test@example.com',
        organizationId: 'org-1',
        storeIds: [],
        isOwner: false,
      });

      await expect(guard.canActivate(context)).rejects.toThrow(NotFoundException);
      await expect(guard.canActivate(context)).rejects.toThrow('Store code is required');
    });

    it('should throw NotFoundException when organization is not set', async () => {
      const context = createMockExecutionContext({ storeCode: 'store-code' }, undefined, {
        employeeId: 'emp-1',
        email: 'test@example.com',
        organizationId: 'org-1',
        storeIds: [],
        isOwner: false,
      });

      await expect(guard.canActivate(context)).rejects.toThrow(NotFoundException);
      await expect(guard.canActivate(context)).rejects.toThrow(
        'Organization must be set before StoreGuard',
      );
    });

    it('should throw NotFoundException when store is not found', async () => {
      storeRepository.findByCode.mockResolvedValue(null);

      const context = createMockExecutionContext({ storeCode: 'non-existent' }, mockOrganization, {
        employeeId: 'emp-1',
        email: 'test@example.com',
        organizationId: 'org-1',
        storeIds: [],
        isOwner: false,
      });

      await expect(guard.canActivate(context)).rejects.toThrow(NotFoundException);
      await expect(guard.canActivate(context)).rejects.toThrow('Store not found');
    });

    it('should throw ForbiddenException when store is inactive', async () => {
      storeRepository.findByCode.mockResolvedValue(mockInactiveStore);

      const context = createMockExecutionContext(
        { storeCode: 'store-inactive' },
        mockOrganization,
        {
          employeeId: 'emp-1',
          email: 'test@example.com',
          organizationId: 'org-1',
          storeIds: ['store-2'],
          isOwner: false,
        },
      );

      await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
      await expect(guard.canActivate(context)).rejects.toThrow('Store is inactive');
    });

    it('should throw ForbiddenException when user does not have access to store', async () => {
      storeRepository.findByCode.mockResolvedValue(mockStore);

      const context = createMockExecutionContext({ storeCode: 'store-code' }, mockOrganization, {
        employeeId: 'emp-1',
        email: 'test@example.com',
        organizationId: 'org-1',
        storeIds: ['store-2'], // Different store
        isOwner: false,
      });

      await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
      await expect(guard.canActivate(context)).rejects.toThrow(
        'You do not have access to this store',
      );
    });

    it('should allow access when user storeIds is empty', async () => {
      storeRepository.findByCode.mockResolvedValue(mockStore);

      const context = createMockExecutionContext({ storeCode: 'store-code' }, mockOrganization, {
        employeeId: 'emp-1',
        email: 'test@example.com',
        organizationId: 'org-1',
        storeIds: [], // Empty array
        isOwner: false,
      });

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
    });

    it('should allow access when user storeIds is not set', async () => {
      storeRepository.findByCode.mockResolvedValue(mockStore);

      const context = createMockExecutionContext(
        { storeCode: 'store-code' },
        mockOrganization,
        undefined,
      );

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
    });

    it('should attach store to request', async () => {
      storeRepository.findByCode.mockResolvedValue(mockStore);

      const request = {
        params: { storeCode: 'store-code' },
        organization: mockOrganization,
        user: {
          employeeId: 'emp-1',
          email: 'test@example.com',
          organizationId: 'org-1',
          storeIds: ['store-1'],
          isOwner: false,
        },
        store: undefined as Store | undefined,
      };

      const context = {
        switchToHttp: () => ({
          getRequest: () => request,
        }),
      } as unknown as ExecutionContext;

      await guard.canActivate(context);

      expect(request.store).toBe(mockStore);
    });
  });
});
