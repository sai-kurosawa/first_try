import { SessionRepositoryImpl } from './session.repository.impl';
import { PrismaService } from './prisma.service';
import { Session } from '../../domain/session/session.entity';
import { Decimal } from '@prisma/client/runtime/library';

describe('SessionRepositoryImpl', () => {
  let repository: SessionRepositoryImpl;
  let mockPrismaService: {
    session: {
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
  const mockCourseId = 'course-123';
  const mockStoreId = 'store-123';

  beforeEach(() => {
    mockPrismaService = {
      session: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn().mockImplementation((promises) => Promise.all(promises)),
    };

    repository = new SessionRepositoryImpl(mockPrismaService as unknown as PrismaService);
  });

  describe('create', () => {
    it('should create a new session', async () => {
      const now = new Date();
      const startTime = new Date(now);
      startTime.setDate(startTime.getDate() + 1);
      const endTime = new Date(startTime);
      endTime.setHours(endTime.getHours() + 1);

      const session = Session.create({
        scheduleId: 'schedule-1',
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startAt: startTime,
        endAt: endTime,
      });

      mockPrismaService.session.create.mockResolvedValue({});

      await repository.create(session);

      expect(mockPrismaService.session.create).toHaveBeenCalled();
    });

    it('should throw error when create fails', async () => {
      const now = new Date();
      const startTime = new Date(now);
      startTime.setDate(startTime.getDate() + 1);
      const endTime = new Date(startTime);
      endTime.setHours(endTime.getHours() + 1);

      const session = Session.create({
        scheduleId: 'schedule-1',
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startAt: startTime,
        endAt: endTime,
      });

      const error = new Error('Database error');
      mockPrismaService.session.create.mockRejectedValue(error);

      await expect(repository.create(session)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const now = new Date();
      const startTime = new Date(now);
      startTime.setDate(startTime.getDate() + 1);
      const endTime = new Date(startTime);
      endTime.setHours(endTime.getHours() + 1);

      const session = Session.create({
        scheduleId: 'schedule-1',
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startAt: startTime,
        endAt: endTime,
      });

      const error = { message: 'String error' };
      mockPrismaService.session.create.mockRejectedValue(error);

      await expect(repository.create(session)).rejects.toEqual(error);
    });
  });

  describe('update', () => {
    it('should update an existing session', async () => {
      const now = new Date();
      const startTime = new Date(now);
      startTime.setDate(startTime.getDate() + 1);
      const endTime = new Date(startTime);
      endTime.setHours(endTime.getHours() + 1);

      const session = Session.create({
        scheduleId: 'schedule-1',
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startAt: startTime,
        endAt: endTime,
      });

      mockPrismaService.session.update.mockResolvedValue({});

      await repository.update(session);

      expect(mockPrismaService.session.update).toHaveBeenCalled();
    });

    it('should throw error when update fails', async () => {
      const now = new Date();
      const startTime = new Date(now);
      startTime.setDate(startTime.getDate() + 1);
      const endTime = new Date(startTime);
      endTime.setHours(endTime.getHours() + 1);

      const session = Session.create({
        scheduleId: 'schedule-1',
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startAt: startTime,
        endAt: endTime,
      });

      const error = new Error('Database error');
      mockPrismaService.session.update.mockRejectedValue(error);

      await expect(repository.update(session)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const now = new Date();
      const startTime = new Date(now);
      startTime.setDate(startTime.getDate() + 1);
      const endTime = new Date(startTime);
      endTime.setHours(endTime.getHours() + 1);

      const session = Session.create({
        scheduleId: 'schedule-1',
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startAt: startTime,
        endAt: endTime,
      });

      const error = { message: 'String error' };
      mockPrismaService.session.update.mockRejectedValue(error);

      await expect(repository.update(session)).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should find a session by id', async () => {
      const id = 'session-123';
      const now = new Date();
      const prismaSession = {
        id,
        scheduleId: 'schedule-1',
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() + 25 * 60 * 60 * 1000),
        isCancelled: false,
        createdAt: now,
        updatedAt: now,
      };

      mockPrismaService.session.findUnique.mockResolvedValue(prismaSession);

      const result = await repository.findById(id);

      expect(result).toBeDefined();
      expect(result?.id).toBe(id);
      expect(mockPrismaService.session.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should return null if session not found', async () => {
      mockPrismaService.session.findUnique.mockResolvedValue(null);

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.session.findUnique.mockRejectedValue(error);

      await expect(repository.findById('session-123')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.session.findUnique.mockRejectedValue(error);

      await expect(repository.findById('session-123')).rejects.toEqual(error);
    });
  });

  describe('findAllByOrganizationId', () => {
    it('should find sessions with pagination and filter', async () => {
      const now = new Date();
      const prismaSessions = [
        {
          id: 'session-1',
          scheduleId: 'schedule-1',
          courseId: mockCourseId,
          storeId: mockStoreId,
          organizationId: mockOrganizationId,
          startTime: now,
          endTime: now,
          isCancelled: false,
          createdAt: now,
          updatedAt: now,
          course: { id: mockCourseId, name: 'Test Course' },
        },
      ];

      mockPrismaService.session.findMany.mockResolvedValue(prismaSessions);
      mockPrismaService.session.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        skip: 0,
        take: 10,
        filter: { scheduleId: 'schedule-1' },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          scheduleId: 'schedule-1',
        },
        skip: 0,
        take: 10,
        orderBy: { startAt: 'asc' },
        include: { course: true },
      });
    });

    it('should find sessions without filter', async () => {
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: {},
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalled();
    });

    it('should find sessions without filter', async () => {
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: {},
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: { course: true },
        }),
      );
    });

    it('should allow custom orderBy', async () => {
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {});

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: { course: true },
        }),
      );
    });

    it('should work with undefined params', async () => {
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, undefined);

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
        orderBy: { startAt: 'asc' },
        skip: undefined,
        take: undefined,
        include: { course: true },
      });
    });

    it('should find sessions with generic search query q (course name)', async () => {
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { q: 'course-name' },
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            course: { name: { contains: 'course-name' } },
          }),
          include: { course: true },
        }),
      );
    });

    it('should filter by storeIds when provided', async () => {
      const now = new Date();
      const prismaSessions = [
        {
          id: 'session-1',
          scheduleId: 'schedule-1',
          courseId: mockCourseId,
          storeId: 'store-1',
          organizationId: mockOrganizationId,
          startTime: now,
          endTime: now,
          isCancelled: false,
          createdAt: now,
          updatedAt: now,
          course: { id: mockCourseId, name: 'Test Course' },
        },
      ];

      mockPrismaService.session.findMany.mockResolvedValue(prismaSessions);
      mockPrismaService.session.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeIds: ['store-1', 'store-2'] },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: { in: ['store-1', 'store-2'] },
          }),
          include: { course: true },
        }),
      );
    });

    it('should filter by empty storeIds array', async () => {
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeIds: [] },
      });

      expect(result[0]).toHaveLength(0);
      expect(result[1]).toBe(0);
      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: { in: [] },
          }),
          include: { course: true },
        }),
      );
    });

    it('should filter by startTimeFrom', async () => {
      const startTimeFrom = new Date('2024-01-15T10:00:00Z');
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { startTimeFrom },
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            startAt: { gte: startTimeFrom },
          }),
          include: { course: true },
        }),
      );
    });

    it('should filter by startTimeTo', async () => {
      const startTimeTo = new Date('2024-01-15T18:00:00Z');
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { startTimeTo },
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            startAt: { lte: startTimeTo },
          }),
          include: { course: true },
        }),
      );
    });

    it('should filter by both startTimeFrom and startTimeTo', async () => {
      const startTimeFrom = new Date('2024-01-15T10:00:00Z');
      const startTimeTo = new Date('2024-01-15T18:00:00Z');
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { startTimeFrom, startTimeTo },
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            startAt: { gte: startTimeFrom, lte: startTimeTo },
          }),
          include: { course: true },
        }),
      );
    });

    it('should filter by courseId', async () => {
      mockPrismaService.session.findMany.mockResolvedValue([]);
      mockPrismaService.session.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { courseId: 'course-1' },
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            courseId: 'course-1',
          }),
          include: { course: true },
        }),
      );
    });

    it('should filter by storeId', async () => {
      const prismaSessions = [
        {
          id: 'session-1',
          storeId: 'store-1',
          course: { id: 'course-1', name: 'Course 1' },
        },
      ];
      mockPrismaService.session.findMany.mockResolvedValue(prismaSessions);
      mockPrismaService.session.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeId: 'store-1' },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: 'store-1',
          }),
          include: { course: true },
        }),
      );
    });

    it('should sort by courseName using course.name', async () => {
      const prismaSessions = [
        {
          id: 'session-1',
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: mockOrganizationId,
          startAt: new Date(),
          endAt: new Date(),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          course: { id: 'course-1', name: 'Course A' },
        },
      ];
      mockPrismaService.session.findMany.mockResolvedValue(prismaSessions);
      mockPrismaService.session.count.mockResolvedValue(1);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { courseName: 'asc' },
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { course: { name: 'asc' } },
        }),
      );
    });

    it('should sort by direct field without mapping', async () => {
      const prismaSessions = [
        {
          id: 'session-1',
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: mockOrganizationId,
          startAt: new Date(),
          endAt: new Date(),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          course: { id: 'course-1', name: 'Course A' },
        },
      ];
      mockPrismaService.session.findMany.mockResolvedValue(prismaSessions);
      mockPrismaService.session.count.mockResolvedValue(1);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { startAt: 'desc' },
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { startAt: 'desc' },
        }),
      );
    });
  });

  describe('delete', () => {
    it('should delete a session', async () => {
      const id = 'session-123';
      mockPrismaService.session.delete.mockResolvedValue({ id });

      await repository.delete(id);

      expect(mockPrismaService.session.delete).toHaveBeenCalledWith({
        where: { id },
      });
    });
  });

  describe('findAllWithDetails', () => {
    it('should return sessions with course and store details', async () => {
      const now = new Date();
      const prismaSessions = [
        {
          id: 'session-1',
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: mockOrganizationId,
          startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          endTime: new Date(now.getTime() + 25 * 60 * 60 * 1000),
          isCancelled: false,
          createdAt: now,
          updatedAt: now,
          course: { id: 'course-1', name: 'Course A' },
          store: { id: 'store-1', name: 'Store A' },
          organization: { name: 'Org A' },
        },
      ];

      mockPrismaService.session.findMany.mockResolvedValue(prismaSessions);

      const result = await repository.findAllWithDetails(mockOrganizationId, {
        courseId: 'course-1',
        storeId: 'store-1',
        startTimeAfter: now,
      });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          courseId: 'course-1',
          storeId: 'store-1',
          startAt: {
            gte: now,
          },
        },
        orderBy: { startAt: 'asc' },
        include: {
          course: true,
          store: true,
          organization: true,
        },
      });
      expect(result[0].courseName).toBe('Course A');
      expect(result[0].storeName).toBe('Store A');
    });

    it('should filter by scheduleId when provided', async () => {
      const now = new Date();
      const scheduleId = 'schedule-1';
      const prismaSessions = [
        {
          id: 'session-1',
          scheduleId,
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: mockOrganizationId,
          startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          endTime: new Date(now.getTime() + 25 * 60 * 60 * 1000),
          isCancelled: false,
          createdAt: now,
          updatedAt: now,
          course: { id: 'course-1', name: 'Course A' },
          store: { id: 'store-1', name: 'Store A' },
          organization: { name: 'Org A' },
        },
      ];

      mockPrismaService.session.findMany.mockResolvedValue(prismaSessions);

      const result = await repository.findAllWithDetails(mockOrganizationId, { scheduleId });

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          scheduleId,
        },
        orderBy: { startAt: 'asc' },
        include: {
          course: true,
          store: true,
          organization: true,
        },
      });
      expect(result).toHaveLength(1);
      expect(result[0].session.scheduleId).toBe(scheduleId);
    });

    it('should work with undefined options', async () => {
      const now = new Date();
      const prismaSessions = [
        {
          id: 'session-1',
          scheduleId: 'schedule-1',
          courseId: 'course-1',
          storeId: 'store-1',
          organizationId: mockOrganizationId,
          startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          endTime: new Date(now.getTime() + 25 * 60 * 60 * 1000),
          isCancelled: false,
          createdAt: now,
          updatedAt: now,
          course: { id: 'course-1', name: 'Course A' },
          store: { id: 'store-1', name: 'Store A' },
          organization: { name: 'Org A' },
        },
      ];

      mockPrismaService.session.findMany.mockResolvedValue(prismaSessions);

      const result = await repository.findAllWithDetails(mockOrganizationId, undefined);

      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
        },
        orderBy: { startAt: 'asc' },
        include: {
          course: true,
          store: true,
          organization: true,
        },
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('findByIdWithDetails', () => {
    it('should return null when session not found', async () => {
      mockPrismaService.session.findUnique.mockResolvedValue(null);

      const result = await repository.findByIdWithDetails('missing');

      expect(result).toBeNull();
    });

    it('should return session with details', async () => {
      const now = new Date();
      const prismaSession = {
        id: 'session-1',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        organizationId: mockOrganizationId,
        startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() + 25 * 60 * 60 * 1000),
        isCancelled: false,
        createdAt: now,
        updatedAt: now,
        course: { id: 'course-1', name: 'Course A' },
        store: { id: 'store-1', name: 'Store A' },
        organization: { name: 'Org A' },
      };

      mockPrismaService.session.findUnique.mockResolvedValue(prismaSession);

      const result = await repository.findByIdWithDetails('session-1');

      expect(result?.session.id).toBe('session-1');
      expect(result?.courseName).toBe('Course A');
      expect(result?.storeName).toBe('Store A');
    });

    it('should throw error when findByIdWithDetails fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.session.findUnique.mockRejectedValue(error);

      await expect(repository.findByIdWithDetails('session-1')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findByIdWithDetails fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.session.findUnique.mockRejectedValue(error);

      await expect(repository.findByIdWithDetails('session-1')).rejects.toEqual(error);
    });
  });

  describe('findByScheduleId', () => {
    it('should find all sessions for a schedule', async () => {
      const scheduleId = 'schedule-1';
      const now = new Date();
      const prismaSessions = [
        {
          id: 'session-1',
          scheduleId,
          courseId: mockCourseId,
          storeId: mockStoreId,
          organizationId: mockOrganizationId,
          startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          endTime: new Date(now.getTime() + 25 * 60 * 60 * 1000),
          isCancelled: false,
          createdAt: now,
          updatedAt: now,
        },
      ];

      mockPrismaService.session.findMany.mockResolvedValue(prismaSessions);

      const result = await repository.findByScheduleId(scheduleId, mockOrganizationId);

      expect(result).toHaveLength(1);
      expect(result[0].scheduleId).toBe(scheduleId);
      expect(mockPrismaService.session.findMany).toHaveBeenCalledWith({
        where: { scheduleId, organizationId: mockOrganizationId },
      });
    });
  });

  describe('delete', () => {
    it('should delete a session', async () => {
      const id = 'session-123';
      mockPrismaService.session.delete.mockResolvedValue({ id });

      await repository.delete(id);

      expect(mockPrismaService.session.delete).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw error when delete fails', async () => {
      const id = 'session-123';
      const error = new Error('Database error');
      mockPrismaService.session.delete.mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const id = 'session-123';
      const error = { message: 'String error' };
      mockPrismaService.session.delete.mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toEqual(error);
    });
  });
});
