import { ScheduleRepositoryImpl } from './schedule.repository.impl';
import { PrismaService } from './prisma.service';
import { Schedule } from '../../domain/schedule/schedule.entity';

describe('ScheduleRepositoryImpl', () => {
  let repository: ScheduleRepositoryImpl;
  let mockPrismaService: {
    schedule: {
      findUnique: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';

  beforeEach(() => {
    mockPrismaService = {
      schedule: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn().mockImplementation((promises) => Promise.all(promises)),
    };

    repository = new ScheduleRepositoryImpl(mockPrismaService as unknown as PrismaService);
  });

  describe('create', () => {
    it('should create a new schedule', async () => {
      const startTime = '10:00';
      const endTime = '11:00';

      const schedule = Schedule.create({
        courseId: 'course-1',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime,
        endTime,
      });

      mockPrismaService.schedule.create.mockResolvedValue(schedule);

      await repository.create(schedule);

      expect(mockPrismaService.schedule.create).toHaveBeenCalled();
    });

    it('should throw error when create fails', async () => {
      const schedule = Schedule.create({
        courseId: 'course-1',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      const error = new Error('Database error');
      mockPrismaService.schedule.create.mockRejectedValue(error);

      await expect(repository.create(schedule)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const schedule = Schedule.create({
        courseId: 'course-1',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      const error = { message: 'String error' };
      mockPrismaService.schedule.create.mockRejectedValue(error);

      await expect(repository.create(schedule)).rejects.toEqual(error);
    });
  });

  describe('update', () => {
    it('should update an existing schedule', async () => {
      const startTime = '10:00';
      const endTime = '11:00';

      const schedule = Schedule.create({
        courseId: 'course-1',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime,
        endTime,
      });

      mockPrismaService.schedule.update.mockResolvedValue(schedule);

      await repository.update(schedule);

      expect(mockPrismaService.schedule.update).toHaveBeenCalled();
    });

    it('should throw error when update fails', async () => {
      const schedule = Schedule.create({
        courseId: 'course-1',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      const error = new Error('Database error');
      mockPrismaService.schedule.update.mockRejectedValue(error);

      await expect(repository.update(schedule)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const schedule = Schedule.create({
        courseId: 'course-1',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      const error = { message: 'String error' };
      mockPrismaService.schedule.update.mockRejectedValue(error);

      await expect(repository.update(schedule)).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should find a schedule by id', async () => {
      const id = 'schedule-123';
      const now = new Date();
      const prismaSchedule = {
        id,
        courseId: 'course-1',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
        isActive: true,
        recurrencePattern: null,
        recurrenceStartDate: null,
        recurrenceEndDate: null,
        recurrenceCount: null,
        exceptionDates: null,
        createdAt: now,
        updatedAt: now,
      };

      mockPrismaService.schedule.findUnique.mockResolvedValue(prismaSchedule);

      const result = await repository.findById(id);

      expect(result).toBeDefined();
      expect(result?.id).toBe(id);
      expect(mockPrismaService.schedule.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should return null if schedule not found', async () => {
      mockPrismaService.schedule.findUnique.mockResolvedValue(null);

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.schedule.findUnique.mockRejectedValue(error);

      await expect(repository.findById('schedule-123')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.schedule.findUnique.mockRejectedValue(error);

      await expect(repository.findById('schedule-123')).rejects.toEqual(error);
    });
  });

  describe('findAllByOrganizationId', () => {
    it('should find schedules with pagination and filter', async () => {
      const now = new Date();
      const prismaSchedules = [
        {
          id: 'schedule-1',
          courseId: 'course-1',
          storeId: mockStoreId,
          organizationId: mockOrganizationId,
          startTime: '10:00',
          endTime: '11:00',
          isActive: true,
          recurrencePattern: null,
          recurrenceEndDate: null,
          recurrenceCount: null,
          exceptionDates: null,
          createdAt: now,
          updatedAt: now,
        },
      ];

      mockPrismaService.schedule.findMany.mockResolvedValue(prismaSchedules);
      mockPrismaService.schedule.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        skip: 0,
        take: 10,
        filter: { courseId: 'course-1' },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.schedule.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          courseId: 'course-1',
        },
        skip: 0,
        take: 10,
        orderBy: { startTime: 'asc' }, // ScheduleのstartTimeは文字列（HH:mm形式）なので変更不要
      });
    });

    it('should find schedules with storeId filter', async () => {
      mockPrismaService.schedule.findMany.mockResolvedValue([]);
      mockPrismaService.schedule.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeId: mockStoreId },
      });

      expect(mockPrismaService.schedule.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: mockStoreId,
          }),
        }),
      );
    });

    it('should allow custom orderBy', async () => {
      mockPrismaService.schedule.findMany.mockResolvedValue([]);
      mockPrismaService.schedule.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { createdAt: 'desc' },
      });

      expect(mockPrismaService.schedule.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        }),
      );
    });

    it('should work with undefined params', async () => {
      mockPrismaService.schedule.findMany.mockResolvedValue([]);
      mockPrismaService.schedule.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, undefined);

      expect(mockPrismaService.schedule.findMany).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
        orderBy: { startTime: 'asc' }, // ScheduleのstartTimeは文字列（HH:mm形式）なので変更不要
        skip: undefined,
        take: undefined,
      });
    });

    it('should find schedules with generic search query q (course name)', async () => {
      mockPrismaService.schedule.findMany.mockResolvedValue([]);
      mockPrismaService.schedule.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { q: 'course-name' },
      });

      expect(mockPrismaService.schedule.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            course: { name: { contains: 'course-name' } },
          }),
        }),
      );
    });

    it('should find schedules with isActive filter', async () => {
      mockPrismaService.schedule.findMany.mockResolvedValue([]);
      mockPrismaService.schedule.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { isActive: true },
      });

      expect(mockPrismaService.schedule.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            isActive: true,
          }),
        }),
      );
    });

    it('should filter by storeIds when provided', async () => {
      const now = new Date();
      const prismaSchedules = [
        {
          id: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: mockOrganizationId,
          startTime: '10:00',
          endTime: '11:00',
          isActive: true,
          recurrencePattern: null,
          recurrenceEndDate: null,
          recurrenceCount: null,
          exceptionDates: null,
          createdAt: now,
          updatedAt: now,
        },
      ];

      mockPrismaService.schedule.findMany.mockResolvedValue(prismaSchedules);
      mockPrismaService.schedule.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeIds: ['store-1', 'store-2'] },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.schedule.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: { in: ['store-1', 'store-2'] },
          }),
        }),
      );
    });

    it('should filter by empty storeIds array', async () => {
      mockPrismaService.schedule.findMany.mockResolvedValue([]);
      mockPrismaService.schedule.count.mockResolvedValue(0);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeIds: [] },
      });

      expect(result[0]).toHaveLength(0);
      expect(result[1]).toBe(0);
      expect(mockPrismaService.schedule.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: { in: [] },
          }),
        }),
      );
    });
  });

  describe('delete', () => {
    it('should delete a schedule', async () => {
      const id = 'schedule-123';
      mockPrismaService.schedule.delete.mockResolvedValue({ id });

      await repository.delete(id);

      expect(mockPrismaService.schedule.delete).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw error when delete fails', async () => {
      const id = 'schedule-123';
      const error = new Error('Database error');
      mockPrismaService.schedule.delete.mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const id = 'schedule-123';
      const error = { message: 'String error' };
      mockPrismaService.schedule.delete.mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toEqual(error);
    });
  });
});
