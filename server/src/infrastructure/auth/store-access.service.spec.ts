import { Test, TestingModule } from '@nestjs/testing';
import { StoreAccessServiceImpl } from './store-access.service';
import { StoreRepository, STORE_REPOSITORY } from '@domain/store/store.repository';
import { Organization } from '@domain/organization/organization.entity';
import { Store } from '@domain/store/store.entity';
import { UserContext } from '@application/common/user-context';
import { ForbiddenException } from '@nestjs/common';

describe('StoreAccessServiceImpl', () => {
  let service: StoreAccessServiceImpl;
  let storeRepository: jest.Mocked<StoreRepository>;

  const mockOrganization = Organization.reconstitute({
    id: 'org-123',
    code: 'org-code',
    name: 'Test Org',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const mockStores = [
    Store.create({
      code: 'store-1',
      name: 'Store 1',
      organizationId: mockOrganization.id,
    }),
    Store.create({
      code: 'store-2',
      name: 'Store 2',
      organizationId: mockOrganization.id,
    }),
    Store.create({
      code: 'store-3',
      name: 'Store 3',
      organizationId: mockOrganization.id,
    }),
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StoreAccessServiceImpl,
        {
          provide: STORE_REPOSITORY,
          useValue: {
            findAllByOrganizationId: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<StoreAccessServiceImpl>(StoreAccessServiceImpl);
    storeRepository = module.get(STORE_REPOSITORY);
  });

  describe('getEffectiveStoreIds', () => {
    it('should return all store IDs when user is owner', async () => {
      const user: UserContext = {
        employeeId: 'emp-123',
        email: 'test@example.com',
        organizationId: mockOrganization.id,
        storeIds: ['store-1'],
        isOwner: true,
      };

      storeRepository.findAllByOrganizationId.mockResolvedValue([mockStores, 3]);

      const result = await service.getEffectiveStoreIds(user);

      expect(storeRepository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganization.id);
      expect(result).toEqual([mockStores[0].id, mockStores[1].id, mockStores[2].id]);
    });

    it('should return user storeIds when user is not owner', async () => {
      const user: UserContext = {
        employeeId: 'emp-123',
        email: 'test@example.com',
        organizationId: mockOrganization.id,
        storeIds: ['store-1', 'store-2'],
        isOwner: false,
      };

      const result = await service.getEffectiveStoreIds(user);

      expect(storeRepository.findAllByOrganizationId).not.toHaveBeenCalled();
      expect(result).toEqual(['store-1', 'store-2']);
    });

    it('should return empty array when user is not owner and has no storeIds', async () => {
      const user: UserContext = {
        employeeId: 'emp-123',
        email: 'test@example.com',
        organizationId: mockOrganization.id,
        storeIds: [],
        isOwner: false,
      };

      const result = await service.getEffectiveStoreIds(user);

      expect(storeRepository.findAllByOrganizationId).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });

    it('should return empty array when user is owner but organization has no stores', async () => {
      const user: UserContext = {
        employeeId: 'emp-123',
        email: 'test@example.com',
        organizationId: mockOrganization.id,
        storeIds: ['store-1'],
        isOwner: true,
      };

      storeRepository.findAllByOrganizationId.mockResolvedValue([[], 0]);

      const result = await service.getEffectiveStoreIds(user);

      expect(storeRepository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganization.id);
      expect(result).toEqual([]);
    });
  });

  describe('validateStoreAccess', () => {
    it('should not throw when user has access to the store', async () => {
      const user: UserContext = {
        employeeId: 'emp-123',
        email: 'test@example.com',
        organizationId: mockOrganization.id,
        storeIds: ['store-1', 'store-2'],
        isOwner: false,
      };

      storeRepository.findAllByOrganizationId.mockResolvedValue([mockStores, 3]);

      await expect(service.validateStoreAccess(user, 'store-1')).resolves.not.toThrow();
    });

    it('should throw ForbiddenException when user does not have access to the store', async () => {
      const user: UserContext = {
        employeeId: 'emp-123',
        email: 'test@example.com',
        organizationId: mockOrganization.id,
        storeIds: ['store-1'],
        isOwner: false,
      };

      await expect(service.validateStoreAccess(user, 'store-2')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ForbiddenException when user has empty storeIds', async () => {
      const user: UserContext = {
        employeeId: 'emp-123',
        email: 'test@example.com',
        organizationId: mockOrganization.id,
        storeIds: [],
        isOwner: false,
      };

      await expect(service.validateStoreAccess(user, 'store-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should not throw when user is owner and has access to all stores', async () => {
      const user: UserContext = {
        employeeId: 'emp-123',
        email: 'test@example.com',
        organizationId: mockOrganization.id,
        storeIds: ['store-1'],
        isOwner: true,
      };

      storeRepository.findAllByOrganizationId.mockResolvedValue([mockStores, 3]);

      await expect(service.validateStoreAccess(user, mockStores[0].id)).resolves.not.toThrow();
    });
  });
});
