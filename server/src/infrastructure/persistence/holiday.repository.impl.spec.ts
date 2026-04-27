import { HolidayRepositoryImpl } from './holiday.repository.impl';
import { PrismaService } from './prisma.service';
import { Holiday } from '@domain/holiday/holiday.entity';

describe('HolidayRepositoryImpl', () => {
  let repository: HolidayRepositoryImpl;
  let mockPrismaService: {
    holiday: {
      create: jest.Mock;
      update: jest.Mock;
      findUnique: jest.Mock;
      findMany: jest.Mock;
      findFirst: jest.Mock;
      delete: jest.Mock;
      count: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const mockOrganizationId = 'org-123';

  beforeEach(() => {
    mockPrismaService = {
      holiday: {
        create: jest.fn(),
        update: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
      $transaction: jest.fn((promises) => Promise.all(promises)),
    };

    repository = new HolidayRepositoryImpl(mockPrismaService as unknown as PrismaService);
  });

  describe('create', () => {
    it('should create new holiday', async () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: 'store-1',
      });

      mockPrismaService.holiday.create.mockResolvedValue({});

      await repository.create(holiday);

      expect(mockPrismaService.holiday.create).toHaveBeenCalledWith({
        data: {
          id: holiday.id,
          name: holiday.name,
          date: holiday.date,
          organizationId: holiday.organizationId,
          storeId: holiday.storeId,
          createdAt: holiday.createdAt,
          updatedAt: holiday.updatedAt,
        },
      });
    });

    it('should throw error when create fails', async () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: 'store-1',
      });

      const error = new Error('Database error');
      mockPrismaService.holiday.create.mockRejectedValue(error);

      await expect(repository.create(holiday)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: 'store-1',
      });

      const error = { message: 'String error' };
      mockPrismaService.holiday.create.mockRejectedValue(error);

      await expect(repository.create(holiday)).rejects.toEqual(error);
    });
  });

  describe('update', () => {
    it('should update existing holiday', async () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.reconstitute({
        id: 'holiday-123',
        name: '元旦',
        date,
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockPrismaService.holiday.update.mockResolvedValue({});

      await repository.update(holiday);

      expect(mockPrismaService.holiday.update).toHaveBeenCalledWith({
        where: { id: holiday.id },
        data: {
          name: holiday.name,
          date: holiday.date,
          updatedAt: holiday.updatedAt,
        },
      });
    });

    it('should throw error when update fails', async () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.reconstitute({
        id: 'holiday-123',
        name: '元旦',
        date,
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const error = new Error('Database error');
      mockPrismaService.holiday.update.mockRejectedValue(error);

      await expect(repository.update(holiday)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.reconstitute({
        id: 'holiday-123',
        name: '元旦',
        date,
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const error = { message: 'String error' };
      mockPrismaService.holiday.update.mockRejectedValue(error);

      await expect(repository.update(holiday)).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should find holiday by id', async () => {
      const holidayId = 'holiday-id-123';
      const date = new Date('2024-01-01');
      const prismaHoliday = {
        id: holidayId,
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.holiday.findUnique.mockResolvedValue(prismaHoliday);

      const result = await repository.findById(holidayId);

      expect(result).toBeDefined();
      expect(result?.id).toBe(holidayId);
      expect(result?.name).toBe('元日');
      expect(mockPrismaService.holiday.findUnique).toHaveBeenCalledWith({
        where: { id: holidayId },
      });
    });

    it('should return null if holiday not found', async () => {
      mockPrismaService.holiday.findUnique.mockResolvedValue(null);

      const result = await repository.findById('non-existent-id');

      expect(result).toBeNull();
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.holiday.findUnique.mockRejectedValue(error);

      await expect(repository.findById('holiday-123')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.holiday.findUnique.mockRejectedValue(error);

      await expect(repository.findById('holiday-123')).rejects.toEqual(error);
    });
  });

  describe('findAllByOrganizationId', () => {
    it('should find all holidays by organizationId', async () => {
      const date1 = new Date('2024-01-01');
      const date2 = new Date('2024-12-31');
      const prismaHolidays = [
        {
          id: 'holiday-1',
          name: '元日',
          date: date1,
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
        {
          id: 'holiday-2',
          name: '大晦日',
          date: date2,
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          createdAt: new Date('2024-01-02'),
          updatedAt: new Date('2024-01-02'),
        },
      ];

      mockPrismaService.holiday.findMany.mockResolvedValue(prismaHolidays);
      mockPrismaService.holiday.count.mockResolvedValue(2);

      const result = await repository.findAllByOrganizationId(mockOrganizationId);

      expect(result[0]).toHaveLength(2);
      expect(result[0][0].name).toBe('元日');
      expect(result[0][1].name).toBe('大晦日');
      expect(result[1]).toBe(2); // total

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
      expect(mockPrismaService.holiday.findMany).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
        orderBy: { date: 'asc' },
      });
      expect(mockPrismaService.holiday.count).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
      });
    });

    it('should return empty array if no holidays found', async () => {
      mockPrismaService.holiday.findMany.mockResolvedValue([]);
      mockPrismaService.holiday.count.mockResolvedValue(0);

      const result = await repository.findAllByOrganizationId(mockOrganizationId);

      expect(result).toEqual([[], 0]);
    });

    it('should find holidays by search query', async () => {
      const searchQuery = '元日';
      const date = new Date('2024-01-01');
      mockPrismaService.holiday.findMany.mockResolvedValue([
        {
          id: 'holiday-1',
          name: '元日',
          date,
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.holiday.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { name: searchQuery },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].name).toBe('元日');
      expect(result[1]).toBe(1);
    });

    it('should find holidays by q filter', async () => {
      const searchQuery = '元日';
      const date = new Date('2024-01-01');
      mockPrismaService.holiday.findMany.mockResolvedValue([
        {
          id: 'holiday-1',
          name: '元日',
          date,
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.holiday.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { q: searchQuery },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].name).toBe('元日');
    });

    it('should find holidays by storeId', async () => {
      const date = new Date('2024-01-01');
      mockPrismaService.holiday.findMany.mockResolvedValue([
        {
          id: 'holiday-1',
          name: '元日',
          date,
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.holiday.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeId: 'store-1' },
      });

      expect(result[0]).toHaveLength(1);
      expect(mockPrismaService.holiday.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: 'store-1',
          }),
        }),
      );
    });

    it('should find holidays by storeIds', async () => {
      const date = new Date('2024-01-01');
      mockPrismaService.holiday.findMany.mockResolvedValue([
        {
          id: 'holiday-1',
          name: '元日',
          date,
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.holiday.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeIds: ['store-1', 'store-2'] },
      });

      expect(result[0]).toHaveLength(1);
      expect(mockPrismaService.holiday.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: { in: ['store-1', 'store-2'] },
          }),
        }),
      );
    });

    it('should find holidays by date range', async () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-12-31');
      const date = new Date('2024-06-15');
      mockPrismaService.holiday.findMany.mockResolvedValue([
        {
          id: 'holiday-1',
          name: '祝日',
          date,
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.holiday.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { startDate, endDate },
      });

      expect(result[0]).toHaveLength(1);
      expect(mockPrismaService.holiday.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            date: {
              gte: startDate,
              lte: endDate,
            },
          }),
        }),
      );
    });

    it('should support pagination', async () => {
      const date = new Date('2024-01-01');
      mockPrismaService.holiday.findMany.mockResolvedValue([
        {
          id: 'holiday-1',
          name: '元日',
          date,
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.holiday.count.mockResolvedValue(10);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        skip: 0,
        take: 10,
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(10);
      expect(mockPrismaService.holiday.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 10,
        }),
      );
    });

    it('should support custom orderBy', async () => {
      const date = new Date('2024-01-01');
      mockPrismaService.holiday.findMany.mockResolvedValue([
        {
          id: 'holiday-1',
          name: '元日',
          date,
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.holiday.count.mockResolvedValue(1);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { date: 'desc' },
      });

      expect(mockPrismaService.holiday.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { date: 'desc' },
        }),
      );
    });
  });

  describe('findByDateAndOrganizationIdAndStoreId', () => {
    it('should find holiday by date, organizationId and storeId', async () => {
      const date = new Date('2024-01-01T10:00:00Z');
      const prismaHoliday = {
        id: 'holiday-123',
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.holiday.findFirst.mockResolvedValue(prismaHoliday);

      const result = await repository.findByDateAndOrganizationIdAndStoreId(
        date,
        mockOrganizationId,
        'store-1',
      );

      expect(result).toBeDefined();
      expect(result?.id).toBe('holiday-123');
      expect(result?.name).toBe('元日');
      expect(mockPrismaService.holiday.findFirst).toHaveBeenCalledWith({
        where: {
          date: {
            gte: expect.any(Date),
            lte: expect.any(Date),
          },
          organizationId: mockOrganizationId,
          storeId: 'store-1',
        },
      });
    });

    it('should return null if holiday not found', async () => {
      mockPrismaService.holiday.findFirst.mockResolvedValue(null);

      const result = await repository.findByDateAndOrganizationIdAndStoreId(
        new Date('2024-01-01'),
        mockOrganizationId,
        'store-1',
      );

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete holiday', async () => {
      const holidayId = 'holiday-123';

      mockPrismaService.holiday.delete.mockResolvedValue({});

      await repository.delete(holidayId);

      expect(mockPrismaService.holiday.delete).toHaveBeenCalledWith({
        where: { id: holidayId },
      });
    });

    it('should throw error when delete fails', async () => {
      const holidayId = 'holiday-123';
      const error = new Error('Database error');
      mockPrismaService.holiday.delete.mockRejectedValue(error);

      await expect(repository.delete(holidayId)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const holidayId = 'holiday-123';
      const error = { message: 'String error' };
      mockPrismaService.holiday.delete.mockRejectedValue(error);

      await expect(repository.delete(holidayId)).rejects.toEqual(error);
    });
  });
});
