import { StoreRepositoryImpl } from './store.repository.impl';
import { PrismaService } from './prisma.service';
import { Store, StoreHours } from '../../domain/store/store.entity';
import { Prisma } from '@prisma/client';

describe('StoreRepositoryImpl', () => {
  let repository: StoreRepositoryImpl;
  let mockPrismaService: {
    store: {
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
      findUnique: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const mockOrganizationId = 'org-123';

  beforeEach(() => {
    mockPrismaService = {
      store: {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
      },
      $transaction: jest.fn().mockImplementation((promises) => Promise.all(promises)),
    };

    repository = new StoreRepositoryImpl(mockPrismaService as unknown as PrismaService);
  });

  describe('create', () => {
    it('should create a new store with hours', async () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        hours: { monday: '9:00-18:00' } as StoreHours,
      });

      mockPrismaService.store.create.mockResolvedValue(store);

      await repository.create(store);

      expect(mockPrismaService.store.create).toHaveBeenCalledWith({
        data: {
          id: store.id,
          code: store.code,
          name: store.name,
          organizationId: store.organizationId,
          email: store.email,
          postalCode: store.postalCode,
          prefecture: store.prefecture,
          address: store.address,
          phone: store.phone,
          logo: store.logo,
          siteName: store.siteName,
          description: store.description,
          imageUrl: store.imageUrl,
          courseListImageUrl: store.courseListImageUrl,
          courseListDescription: store.courseListDescription,
          mainColor: store.mainColor,
          returnUrl: store.returnUrl,
          contactUrl: store.contactUrl,
          ga4MeasurementId: store.ga4MeasurementId,
          gtmContainerId: store.gtmContainerId,
          metaPixelId: store.metaPixelId,
          customScript: store.customScript,
          conversionScript: store.conversionScript,
          isActive: store.isActive,
          hours: store.hours ? (store.hours as Prisma.InputJsonValue) : Prisma.DbNull,
          startTime: store.startTime,
          endTime: store.endTime,
          calendarSlotMinutes: store.calendarSlotMinutes,
          createdAt: store.createdAt,
          updatedAt: store.updatedAt,
        },
      });
    });

    it('should create a new store without hours', async () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });

      mockPrismaService.store.create.mockResolvedValue(store);

      await repository.create(store);

      expect(mockPrismaService.store.create).toHaveBeenCalledWith({
        data: {
          id: store.id,
          code: store.code,
          name: store.name,
          organizationId: store.organizationId,
          email: store.email,
          postalCode: store.postalCode,
          prefecture: store.prefecture,
          address: store.address,
          phone: store.phone,
          logo: store.logo,
          siteName: store.siteName,
          description: store.description,
          imageUrl: store.imageUrl,
          courseListImageUrl: store.courseListImageUrl,
          courseListDescription: store.courseListDescription,
          mainColor: store.mainColor,
          returnUrl: store.returnUrl,
          contactUrl: store.contactUrl,
          ga4MeasurementId: store.ga4MeasurementId,
          gtmContainerId: store.gtmContainerId,
          metaPixelId: store.metaPixelId,
          customScript: store.customScript,
          conversionScript: store.conversionScript,
          isActive: store.isActive,
          hours: Prisma.DbNull,
          startTime: store.startTime,
          endTime: store.endTime,
          calendarSlotMinutes: store.calendarSlotMinutes,
          createdAt: store.createdAt,
          updatedAt: store.updatedAt,
        },
      });
    });

    it('should throw error when create fails', async () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });

      const error = new Error('Database error');
      mockPrismaService.store.create.mockRejectedValue(error);

      await expect(repository.create(store)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });

      const error = { message: 'String error' };
      mockPrismaService.store.create.mockRejectedValue(error);

      await expect(repository.create(store)).rejects.toEqual(error);
    });
  });

  describe('update', () => {
    it('should update an existing store with hours', async () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        hours: { monday: '9:00-18:00' } as StoreHours,
      });
      const updatedStore = store.update({ name: '新本店' });

      mockPrismaService.store.update.mockResolvedValue(updatedStore);

      await repository.update(updatedStore);

      expect(mockPrismaService.store.update).toHaveBeenCalledWith({
        where: { id: store.id },
        data: {
          code: updatedStore.code,
          name: updatedStore.name,
          email: updatedStore.email,
          postalCode: updatedStore.postalCode,
          prefecture: updatedStore.prefecture,
          address: updatedStore.address,
          phone: updatedStore.phone,
          logo: updatedStore.logo,
          siteName: updatedStore.siteName,
          description: updatedStore.description,
          imageUrl: updatedStore.imageUrl,
          courseListImageUrl: updatedStore.courseListImageUrl,
          courseListDescription: updatedStore.courseListDescription,
          mainColor: updatedStore.mainColor,
          returnUrl: updatedStore.returnUrl,
          contactUrl: updatedStore.contactUrl,
          ga4MeasurementId: updatedStore.ga4MeasurementId,
          gtmContainerId: updatedStore.gtmContainerId,
          metaPixelId: updatedStore.metaPixelId,
          customScript: updatedStore.customScript,
          conversionScript: updatedStore.conversionScript,
          isActive: updatedStore.isActive,
          hours: updatedStore.hours ? (updatedStore.hours as Prisma.InputJsonValue) : Prisma.DbNull,
          startTime: updatedStore.startTime,
          endTime: updatedStore.endTime,
          calendarSlotMinutes: updatedStore.calendarSlotMinutes,
          updatedAt: updatedStore.updatedAt,
        },
      });
    });

    it('should update an existing store without hours', async () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({ name: '新本店' });

      mockPrismaService.store.update.mockResolvedValue(updatedStore);

      await repository.update(updatedStore);

      expect(mockPrismaService.store.update).toHaveBeenCalledWith({
        where: { id: store.id },
        data: {
          code: updatedStore.code,
          name: updatedStore.name,
          email: updatedStore.email,
          postalCode: updatedStore.postalCode,
          prefecture: updatedStore.prefecture,
          address: updatedStore.address,
          phone: updatedStore.phone,
          logo: updatedStore.logo,
          siteName: updatedStore.siteName,
          description: updatedStore.description,
          imageUrl: updatedStore.imageUrl,
          courseListImageUrl: updatedStore.courseListImageUrl,
          courseListDescription: updatedStore.courseListDescription,
          mainColor: updatedStore.mainColor,
          returnUrl: updatedStore.returnUrl,
          contactUrl: updatedStore.contactUrl,
          ga4MeasurementId: updatedStore.ga4MeasurementId,
          gtmContainerId: updatedStore.gtmContainerId,
          metaPixelId: updatedStore.metaPixelId,
          customScript: updatedStore.customScript,
          conversionScript: updatedStore.conversionScript,
          isActive: updatedStore.isActive,
          hours: Prisma.DbNull,
          startTime: updatedStore.startTime,
          endTime: updatedStore.endTime,
          calendarSlotMinutes: updatedStore.calendarSlotMinutes,
          updatedAt: updatedStore.updatedAt,
        },
      });
    });

    it('should throw error when update fails', async () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({ name: '新本店' });

      const error = new Error('Database error');
      mockPrismaService.store.update.mockRejectedValue(error);

      await expect(repository.update(updatedStore)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({ name: '新本店' });

      const error = { message: 'String error' };
      mockPrismaService.store.update.mockRejectedValue(error);

      await expect(repository.update(updatedStore)).rejects.toEqual(error);
    });
  });

  describe('delete', () => {
    it('should delete a store', async () => {
      const id = 'store-123';
      mockPrismaService.store.delete.mockResolvedValue({ id });

      await repository.delete(id);

      expect(mockPrismaService.store.delete).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw error when delete fails', async () => {
      const id = 'store-123';
      const error = new Error('Database error');
      mockPrismaService.store.delete.mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const id = 'store-123';
      const error = { message: 'String error' };
      mockPrismaService.store.delete.mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should find a store by id', async () => {
      const id = 'store-123';
      const storeData = {
        id,
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        email: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        hours: { monday: '10:00-20:00' },
        postalCode: '100-0001',
        prefecture: '東京都',
        address: '千代田区',
        phone: '03-1234-5678',
        logo: null,
        siteName: null,
        description: null,
        imageUrl: null,
        courseListImageUrl: null,
        courseListDescription: null,
        mainColor: null,
        startTime: null,
        endTime: null,
      };
      mockPrismaService.store.findUnique.mockResolvedValue(storeData);

      const result = await repository.findById(id);

      expect(result).toBeDefined();
      expect(result?.id).toBe(id);
      expect(result?.name).toBe('本店');
      expect(result?.hours).toEqual({ monday: '10:00-20:00' });
    });

    it('should return null if store not found', async () => {
      mockPrismaService.store.findUnique.mockResolvedValue(null);

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.store.findUnique.mockRejectedValue(error);

      await expect(repository.findById('store-123')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.store.findUnique.mockRejectedValue(error);

      await expect(repository.findById('store-123')).rejects.toEqual(error);
    });
  });

  describe('findAllByOrganizationId', () => {
    it('should find all stores for organization with pagination', async () => {
      const storesData = [
        {
          id: '1',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: null,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          postalCode: null,
          prefecture: null,
          address: null,
          phone: null,
          logo: null,
          siteName: null,
          description: null,
          imageUrl: null,
          courseListImageUrl: null,
          courseListDescription: null,
          mainColor: null,
          hours: null,
          startTime: null,
          endTime: null,
        },
        {
          id: '2',
          code: 'ST002',
          name: '支店',
          organizationId: mockOrganizationId,
          email: null,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          postalCode: null,
          prefecture: null,
          address: null,
          phone: null,
          logo: null,
          siteName: null,
          description: null,
          imageUrl: null,
          courseListImageUrl: null,
          courseListDescription: null,
          mainColor: null,
          hours: null,
          startTime: null,
          endTime: null,
        },
      ];
      mockPrismaService.store.findMany.mockResolvedValue(storesData);
      mockPrismaService.store.count.mockResolvedValue(2);

      const result = await repository.findAllByOrganizationId(mockOrganizationId);

      expect(result[0]).toHaveLength(2);
      expect(result[1]).toBe(2);
      expect(result[0][0].code).toBe('ST001');
      expect(result[0][1].code).toBe('ST002');
      expect(mockPrismaService.store.findMany).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should filter by status when provided', async () => {
      const storesData = [
        {
          id: '1',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: null,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          postalCode: null,
          prefecture: null,
          address: null,
          phone: null,
          logo: null,
          siteName: null,
          description: null,
          imageUrl: null,
          courseListImageUrl: null,
          courseListDescription: null,
          mainColor: null,
          hours: null,
          startTime: null,
          endTime: null,
        },
      ];
      mockPrismaService.store.findMany.mockResolvedValue(storesData);
      mockPrismaService.store.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { isActive: true as any },
      });

      expect(result[0]).toHaveLength(1);
      expect(mockPrismaService.store.findMany).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId, isActive: true },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should filter by name when provided', async () => {
      mockPrismaService.store.findMany.mockResolvedValue([]);
      mockPrismaService.store.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { name: '本店' },
      });

      expect(mockPrismaService.store.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            name: { contains: '本店' },
          }),
        }),
      );
    });

    it('should allow custom orderBy', async () => {
      mockPrismaService.store.findMany.mockResolvedValue([]);
      mockPrismaService.store.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { name: 'asc' },
      });

      expect(mockPrismaService.store.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: 'asc' },
        }),
      );
    });

    it('should find stores with generic search query q', async () => {
      mockPrismaService.store.findMany.mockResolvedValue([]);
      mockPrismaService.store.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { q: 'search-term' },
      });

      expect(mockPrismaService.store.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: [{ name: { contains: 'search-term' } }, { code: { contains: 'search-term' } }],
          }),
        }),
      );
    });
  });

  describe('findByCode', () => {
    it('should find a store by code', async () => {
      const code = 'ST001';
      const storeData = {
        id: 'store-123',
        code,
        name: '本店',
        organizationId: mockOrganizationId,
        email: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        postalCode: null,
        prefecture: null,
        address: null,
        phone: null,
        logo: null,
        siteName: null,
        description: null,
        imageUrl: null,
        courseListImageUrl: null,
        courseListDescription: null,
        mainColor: null,
        hours: null,
        startTime: null,
        endTime: null,
      };
      mockPrismaService.store.findUnique.mockResolvedValue(storeData);

      const result = await repository.findByCode(code, mockOrganizationId);

      expect(result).toBeDefined();
      expect(result?.code).toBe(code);
      expect(mockPrismaService.store.findUnique).toHaveBeenCalledWith({
        where: {
          code_organizationId: {
            code,
            organizationId: mockOrganizationId,
          },
        },
      });
    });

    it('should return null if store not found by code', async () => {
      mockPrismaService.store.findUnique.mockResolvedValue(null);

      const result = await repository.findByCode('non-existent', mockOrganizationId);

      expect(result).toBeNull();
    });

    it('should throw error when findByCode fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.store.findUnique.mockRejectedValue(error);

      await expect(repository.findByCode('ST001', mockOrganizationId)).rejects.toThrow(
        'Database error',
      );
    });

    it('should handle non-Error objects when findByCode fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.store.findUnique.mockRejectedValue(error);

      await expect(repository.findByCode('ST001', mockOrganizationId)).rejects.toEqual(error);
    });
  });
});
