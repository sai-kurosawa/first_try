import { Test, TestingModule } from '@nestjs/testing';
import { CourseRepositoryImpl } from './course.repository.impl';
import { PrismaService } from './prisma.service';
import { Course } from '../../domain/course/course.entity';
import { Decimal } from '@prisma/client/runtime/library';

describe('CourseRepositoryImpl', () => {
  let repository: CourseRepositoryImpl;
  // let prismaService: PrismaService;

  const mockPrismaService = {
    course: {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockDate = new Date();
  const mockCourseData = {
    id: 'course-1',
    name: 'Test Course',
    description: 'Description',
    categoryId: 'cat-1',
    storeId: 'store-1',
    capacity: 10,
    duration: 60,
    basePrice: new Decimal(1000),
    organizationId: 'org-1',
    requirements: 'Req',
    itemsToBring: 'Items',
    notes: 'Notes',
    imageUrl: 'URL',
    videoUrl: 'Video',
    courseListImageUrl: undefined,
    courseListDescription: undefined,
    bookingPageDescription: undefined,
    isActive: true,
    publishStartDate: mockDate,
    publishEndDate: mockDate,
    createdAt: mockDate,
    updatedAt: mockDate,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CourseRepositoryImpl, { provide: PrismaService, useValue: mockPrismaService }],
    }).compile();

    repository = module.get<CourseRepositoryImpl>(CourseRepositoryImpl);
    // prismaService = module.get<PrismaService>(PrismaService);

    // Mock $transaction to execute callbacks immediately
    mockPrismaService.$transaction.mockImplementation((callback: any) => {
      if (Array.isArray(callback)) {
        return Promise.resolve(callback);
      }
      return callback(mockPrismaService);
    });
  });

  describe('create', () => {
    it('should create a course', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
      });

      mockPrismaService.course.create.mockResolvedValue(mockCourseData);

      const result = await repository.create(course);

      expect(mockPrismaService.course.create).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Course);
      expect(result.id).toBe(course.id);
      expect(result.basePrice).toBe(1000);
    });

    it('should create a course with reservationFormFields', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
        reservationFormFields: { field1: 'value1' },
      });

      mockPrismaService.course.create.mockResolvedValue({
        ...mockCourseData,
        reservationFormFields: { field1: 'value1' },
      });

      const result = await repository.create(course);

      expect(mockPrismaService.course.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            reservationFormFields: { field1: 'value1' },
          }),
        }),
      );
      expect(result).toBeInstanceOf(Course);
    });

    it('should create a course with null reservationFormFields', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
        reservationFormFields: null,
      });

      mockPrismaService.course.create.mockResolvedValue({
        ...mockCourseData,
        reservationFormFields: null,
      });

      const result = await repository.create(course);

      expect(mockPrismaService.course.create).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Course);
    });

    it('should throw error when create fails', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
      });

      const error = new Error('Database error');
      mockPrismaService.course.create.mockRejectedValue(error);

      await expect(repository.create(course)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
      });

      const error = { message: 'String error' };
      mockPrismaService.course.create.mockRejectedValue(error);

      await expect(repository.create(course)).rejects.toEqual(error);
    });
  });

  describe('update', () => {
    it('should update a course', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
      });

      mockPrismaService.course.update.mockResolvedValue(mockCourseData);

      const result = await repository.update(course);

      expect(mockPrismaService.course.update).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Course);
    });

    it('should update a course with reservationFormFields', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
        reservationFormFields: { field1: 'value1' },
      });

      mockPrismaService.course.update.mockResolvedValue({
        ...mockCourseData,
        reservationFormFields: { field1: 'value1' },
      });

      const result = await repository.update(course);

      expect(mockPrismaService.course.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            reservationFormFields: { field1: 'value1' },
          }),
        }),
      );
      expect(result).toBeInstanceOf(Course);
    });

    it('should update a course with null reservationFormFields', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
        reservationFormFields: null,
      });

      mockPrismaService.course.update.mockResolvedValue({
        ...mockCourseData,
        reservationFormFields: null,
      });

      const result = await repository.update(course);

      expect(mockPrismaService.course.update).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Course);
    });

    it('should throw error when update fails', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
      });

      const error = new Error('Database error');
      mockPrismaService.course.update.mockRejectedValue(error);

      await expect(repository.update(course)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const course = Course.reconstitute({
        ...mockCourseData,
        basePrice: 1000,
        isActive: true,
      });

      const error = { message: 'String error' };
      mockPrismaService.course.update.mockRejectedValue(error);

      await expect(repository.update(course)).rejects.toEqual(error);
    });
  });

  describe('delete', () => {
    it('should delete a course', async () => {
      mockPrismaService.course.delete.mockResolvedValue(mockCourseData);

      await repository.delete('course-1');

      expect(mockPrismaService.course.delete).toHaveBeenCalledWith({ where: { id: 'course-1' } });
    });

    it('should throw error when delete fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.course.delete.mockRejectedValue(error);

      await expect(repository.delete('course-1')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.course.delete.mockRejectedValue(error);

      await expect(repository.delete('course-1')).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should return a course if found', async () => {
      mockPrismaService.course.findUnique.mockResolvedValue(mockCourseData);

      const result = await repository.findById('course-1');

      expect(result).toBeInstanceOf(Course);
      expect(result?.id).toBe('course-1');
    });

    it('should return null if not found', async () => {
      mockPrismaService.course.findUnique.mockResolvedValue(null);

      const result = await repository.findById('course-1');

      expect(result).toBeNull();
    });

    it('should handle optional fields being null', async () => {
      const minimalCourseData = {
        ...mockCourseData,
        requirements: null,
        itemsToBring: null,
        notes: null,
        imageUrl: null,
        videoUrl: null,
        courseListImageUrl: undefined,
        courseListDescription: undefined,
        publishStartDate: null,
        publishEndDate: null,
      };
      mockPrismaService.course.findUnique.mockResolvedValue(minimalCourseData);

      const result = await repository.findById('course-1');

      expect(result).toBeInstanceOf(Course);
      expect(result?.requirements).toBeUndefined();
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.course.findUnique.mockRejectedValue(error);

      await expect(repository.findById('course-1')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.course.findUnique.mockRejectedValue(error);

      await expect(repository.findById('course-1')).rejects.toEqual(error);
    });
  });

  describe('findAllByOrganizationId', () => {
    it('should return an array of courses with total count', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[mockCourseData], 1]);

      const result = await repository.findAllByOrganizationId('org-1');

      expect(result[0]).toHaveLength(1);
      expect(result[0][0]).toBeInstanceOf(Course);
      expect(result[1]).toBe(1);
    });

    it('should filter by name when provided', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[mockCourseData], 1]);

      const result = await repository.findAllByOrganizationId('org-1', {
        filter: { name: 'Test' },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            name: { contains: 'Test' },
          }),
        }),
      );
    });

    it('should filter by isActive when provided as true', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[mockCourseData], 1]);

      const result = await repository.findAllByOrganizationId('org-1', {
        filter: { isActive: true },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            isActive: true,
          }),
        }),
      );
    });

    it('should filter by isActive when provided as false', async () => {
      const inactiveCourse = { ...mockCourseData, isActive: false };
      mockPrismaService.$transaction.mockResolvedValue([[inactiveCourse], 1]);

      const result = await repository.findAllByOrganizationId('org-1', {
        filter: { isActive: false },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            isActive: false,
          }),
        }),
      );
    });

    it('should filter by generic search query q', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[mockCourseData], 1]);

      const result = await repository.findAllByOrganizationId('org-1', {
        filter: { q: 'Test' },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
    });

    it('should handle sorting by categoryName', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[], 0]);

      await repository.findAllByOrganizationId('org-1', {
        orderBy: { categoryName: 'asc' },
      });

      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { category: { name: 'asc' } },
        }),
      );
    });

    it('should handle sorting by storeName', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[], 0]);

      await repository.findAllByOrganizationId('org-1', {
        orderBy: { storeName: 'desc' },
      });

      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { store: { name: 'desc' } },
        }),
      );
    });

    it('should handle sorting by status', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[], 0]);

      await repository.findAllByOrganizationId('org-1', {
        orderBy: { status: 'asc' },
      });

      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { status: 'asc' },
        }),
      );
    });

    it('should filter by storeId when provided', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[mockCourseData], 1]);

      const result = await repository.findAllByOrganizationId('org-1', {
        filter: { storeId: 'store-1' },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: 'store-1',
          }),
        }),
      );
    });

    it('should use default orderBy when not provided', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[mockCourseData], 1]);

      await repository.findAllByOrganizationId('org-1');

      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        }),
      );
    });

    it('should handle skip and take parameters', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[mockCourseData], 1]);

      await repository.findAllByOrganizationId('org-1', {
        skip: 10,
        take: 20,
      });

      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 10,
          take: 20,
        }),
      );
    });

    it('should prioritize q over name when both are provided', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[mockCourseData], 1]);

      await repository.findAllByOrganizationId('org-1', {
        filter: { name: 'Name', q: 'Query' },
      });

      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            name: { contains: 'Query' },
          }),
        }),
      );
    });

    it('should handle courses with null category and store relations', async () => {
      const courseWithNullRelations = {
        ...mockCourseData,
        category: null,
        store: null,
      };
      mockPrismaService.$transaction.mockResolvedValue([[courseWithNullRelations], 1]);

      const result = await repository.findAllByOrganizationId('org-1');

      expect(result[0]).toHaveLength(1);
      expect(result[0][0]).toBeInstanceOf(Course);
      expect((result[0][0] as any).categoryName).toBeUndefined();
      expect((result[0][0] as any).storeName).toBeUndefined();
    });

    it('should handle reservationFormFields in toEntity', async () => {
      const courseWithReservationFormFields = {
        ...mockCourseData,
        reservationFormFields: { field1: 'value1' },
      };
      mockPrismaService.course.findUnique.mockResolvedValue(courseWithReservationFormFields);

      const result = await repository.findById('course-1');

      expect(result).toBeInstanceOf(Course);
      expect(result?.reservationFormFields).toEqual({ field1: 'value1' });
    });

    it('should handle null reservationFormFields in toEntity', async () => {
      const courseWithNullReservationFormFields = {
        ...mockCourseData,
        reservationFormFields: null,
      };
      mockPrismaService.course.findUnique.mockResolvedValue(courseWithNullReservationFormFields);

      const result = await repository.findById('course-1');

      expect(result).toBeInstanceOf(Course);
      expect(result?.reservationFormFields).toBeUndefined();
    });

    it('should handle courses with category and store relations', async () => {
      const courseWithRelations = {
        ...mockCourseData,
        category: { name: 'Category Name' },
        store: { name: 'Store Name' },
      };
      mockPrismaService.$transaction.mockResolvedValue([[courseWithRelations], 1]);

      const result = await repository.findAllByOrganizationId('org-1');

      expect(result[0]).toHaveLength(1);
      expect((result[0][0] as any).categoryName).toBe('Category Name');
      expect((result[0][0] as any).storeName).toBe('Store Name');
    });

    it('should filter by storeIds when provided', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[mockCourseData], 1]);

      const result = await repository.findAllByOrganizationId('org-1', {
        filter: { storeIds: ['store-1', 'store-2'] },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: { in: ['store-1', 'store-2'] },
          }),
        }),
      );
    });

    it('should filter by empty storeIds array', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[], 0]);

      const result = await repository.findAllByOrganizationId('org-1', {
        filter: { storeIds: [] },
      });

      expect(result[0]).toHaveLength(0);
      expect(result[1]).toBe(0);
      expect(mockPrismaService.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: { in: [] },
          }),
        }),
      );
    });
  });
});
