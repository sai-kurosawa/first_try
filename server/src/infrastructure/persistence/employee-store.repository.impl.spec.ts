import { EmployeeStoreRepositoryImpl } from './employee-store.repository.impl';
import { PrismaService } from './prisma.service';
import { EmployeeStore } from '../../domain/employee-store';

describe('EmployeeStoreRepositoryImpl', () => {
  let repository: EmployeeStoreRepositoryImpl;
  let mockPrismaService: {
    employeeStore: {
      create: jest.Mock;
      findUnique: jest.Mock;
      findMany: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
      deleteMany: jest.Mock;
    };
  };

  beforeEach(() => {
    mockPrismaService = {
      employeeStore: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
    };

    repository = new EmployeeStoreRepositoryImpl(mockPrismaService as unknown as PrismaService);
  });

  describe('create', () => {
    it('should create a new EmployeeStore', async () => {
      const employeeStore = EmployeeStore.create({
        employeeId: 'employee-123',
        storeId: 'store-456',
        organizationId: 'org-123',
      });

      mockPrismaService.employeeStore.create.mockResolvedValue({
        id: employeeStore.id,
        employeeId: employeeStore.employeeId,
        storeId: employeeStore.storeId,
        createdAt: employeeStore.createdAt,
        updatedAt: employeeStore.updatedAt,
      });

      await repository.create(employeeStore);

      expect(mockPrismaService.employeeStore.create).toHaveBeenCalledWith({
        data: {
          id: employeeStore.id,
          employeeId: employeeStore.employeeId,
          storeId: employeeStore.storeId,
          organizationId: employeeStore.organizationId,
          createdAt: employeeStore.createdAt,
          updatedAt: employeeStore.updatedAt,
        },
      });
    });
  });

  describe('update', () => {
    it('should update an existing EmployeeStore', async () => {
      const employeeStore = EmployeeStore.reconstitute({
        id: 'es-1',
        employeeId: 'employee-123',
        storeId: 'store-456',
        organizationId: 'org-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockPrismaService.employeeStore.update.mockResolvedValue({
        id: employeeStore.id,
        employeeId: employeeStore.employeeId,
        storeId: employeeStore.storeId,
        createdAt: employeeStore.createdAt,
        updatedAt: employeeStore.updatedAt,
      });

      await repository.update(employeeStore);

      expect(mockPrismaService.employeeStore.update).toHaveBeenCalledWith({
        where: {
          employeeId_storeId: {
            employeeId: employeeStore.employeeId,
            storeId: employeeStore.storeId,
          },
        },
        data: {
          updatedAt: employeeStore.updatedAt,
        },
      });
    });
  });

  describe('findByEmployeeId', () => {
    it('should find all EmployeeStores for an employee', async () => {
      const employeeId = 'employee-123';
      const records = [
        {
          id: 'es-1',
          employeeId,
          storeId: 'store-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'es-2',
          employeeId,
          storeId: 'store-2',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.employeeStore.findMany.mockResolvedValue(records);

      const result = await repository.findByEmployeeId(employeeId);

      expect(mockPrismaService.employeeStore.findMany).toHaveBeenCalledWith({
        where: { employeeId },
      });
      expect(result).toHaveLength(2);
      expect(result[0].storeId).toBe('store-1');
      expect(result[1].storeId).toBe('store-2');
    });
  });

  describe('findByStoreId', () => {
    it('should find all EmployeeStores for a store', async () => {
      const storeId = 'store-123';
      const records = [
        {
          id: 'es-1',
          employeeId: 'employee-1',
          storeId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'es-2',
          employeeId: 'employee-2',
          storeId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.employeeStore.findMany.mockResolvedValue(records);

      const result = await repository.findByStoreId(storeId);

      expect(mockPrismaService.employeeStore.findMany).toHaveBeenCalledWith({
        where: { storeId },
      });
      expect(result).toHaveLength(2);
      expect(result[0].employeeId).toBe('employee-1');
      expect(result[1].employeeId).toBe('employee-2');
    });
  });

  describe('findByEmployeeIdAndStoreId', () => {
    it('should find EmployeeStore by employeeId and storeId', async () => {
      const employeeId = 'employee-123';
      const storeId = 'store-456';
      const record = {
        id: 'es-1',
        employeeId,
        storeId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.employeeStore.findUnique.mockResolvedValue(record);

      const result = await repository.findByEmployeeIdAndStoreId(employeeId, storeId);

      expect(mockPrismaService.employeeStore.findUnique).toHaveBeenCalledWith({
        where: {
          employeeId_storeId: {
            employeeId,
            storeId,
          },
        },
      });
      expect(result?.id).toBe('es-1');
    });

    it('should return null when not found', async () => {
      mockPrismaService.employeeStore.findUnique.mockResolvedValue(null);

      const result = await repository.findByEmployeeIdAndStoreId('employee-123', 'store-456');

      expect(result).toBeNull();
    });
  });

  describe('deleteByEmployeeId', () => {
    it('should delete all EmployeeStores for an employee', async () => {
      const employeeId = 'employee-123';
      mockPrismaService.employeeStore.deleteMany.mockResolvedValue({ count: 2 });

      await repository.deleteByEmployeeId(employeeId);

      expect(mockPrismaService.employeeStore.deleteMany).toHaveBeenCalledWith({
        where: { employeeId },
      });
    });
  });

  describe('deleteByEmployeeIdAndStoreId', () => {
    it('should delete specific EmployeeStore', async () => {
      const employeeId = 'employee-123';
      const storeId = 'store-456';
      mockPrismaService.employeeStore.delete.mockResolvedValue({
        id: 'es-1',
        employeeId,
        storeId,
      });

      await repository.deleteByEmployeeIdAndStoreId(employeeId, storeId);

      expect(mockPrismaService.employeeStore.delete).toHaveBeenCalledWith({
        where: {
          employeeId_storeId: {
            employeeId,
            storeId,
          },
        },
      });
    });
  });
});
