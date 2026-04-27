import { CategoryRepositoryImpl } from './category.repository.impl';
import { PrismaService } from './prisma.service';
import { Category } from '@domain/category/category.entity';

describe('CategoryRepositoryImpl', () => {
  let repository: CategoryRepositoryImpl;
  let mockPrismaService: {
    category: {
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
      category: {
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

    repository = new CategoryRepositoryImpl(mockPrismaService as unknown as PrismaService);
  });

  describe('create', () => {
    it('should create new category', async () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: 'store-1',
      });

      mockPrismaService.category.create.mockResolvedValue({});

      await repository.create(category);

      expect(mockPrismaService.category.create).toHaveBeenCalledWith({
        data: {
          id: category.id,
          name: category.name,
          organizationId: category.organizationId,
          storeId: category.storeId,
          rank: category.rank,
          validStartAt: category.validStartAt,
          validEndAt: category.validEndAt,
          isActive: category.isActive,
          createdAt: category.createdAt,
          updatedAt: category.updatedAt,
        },
      });
    });

    it('should throw error when create fails', async () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: 'store-1',
      });

      const error = new Error('Database error');
      mockPrismaService.category.create.mockRejectedValue(error);

      await expect(repository.create(category)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: 'store-1',
      });

      const error = { message: 'String error' };
      mockPrismaService.category.create.mockRejectedValue(error);

      await expect(repository.create(category)).rejects.toEqual(error);
    });
  });

  describe('update', () => {
    it('should update existing category', async () => {
      const category = Category.reconstitute({
        id: 'category-123',
        name: 'アップデート',
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        rank: 0,
        validStartAt: new Date(),
        validEndAt: new Date(),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockPrismaService.category.update.mockResolvedValue({});

      await repository.update(category);

      expect(mockPrismaService.category.update).toHaveBeenCalledWith({
        where: { id: category.id },
        data: {
          name: category.name,
          rank: category.rank,
          validStartAt: category.validStartAt,
          validEndAt: category.validEndAt,
          isActive: category.isActive,
          updatedAt: category.updatedAt,
        },
      });
    });

    it('should throw error when update fails', async () => {
      const category = Category.reconstitute({
        id: 'category-123',
        name: 'アップデート',
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        rank: 0,
        validStartAt: new Date(),
        validEndAt: new Date(),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const error = new Error('Database error');
      mockPrismaService.category.update.mockRejectedValue(error);

      await expect(repository.update(category)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const category = Category.reconstitute({
        id: 'category-123',
        name: 'アップデート',
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        rank: 0,
        validStartAt: new Date(),
        validEndAt: new Date(),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const error = { message: 'String error' };
      mockPrismaService.category.update.mockRejectedValue(error);

      await expect(repository.update(category)).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should find category by id', async () => {
      const categoryId = 'category-id-123';
      const prismaCategory = {
        id: categoryId,
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        validFrom: null,
        validTo: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.category.findUnique.mockResolvedValue(prismaCategory);

      const result = await repository.findById(categoryId);

      expect(result).toBeDefined();
      expect(result?.id).toBe(categoryId);
      expect(result?.name).toBe('テストカテゴリ');
      expect(mockPrismaService.category.findUnique).toHaveBeenCalledWith({
        where: { id: categoryId },
      });
    });

    it('should return null if category not found', async () => {
      mockPrismaService.category.findUnique.mockResolvedValue(null);

      const result = await repository.findById('non-existent-id');

      expect(result).toBeNull();
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.category.findUnique.mockRejectedValue(error);

      await expect(repository.findById('category-123')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.category.findUnique.mockRejectedValue(error);

      await expect(repository.findById('category-123')).rejects.toEqual(error);
    });
  });

  describe('findAllByOrganizationId', () => {
    it('should find all categories by organizationId', async () => {
      const prismaCategories = [
        {
          id: 'category-1',
          name: 'カテゴリイチ',
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          validStartAt: null,
          validEndAt: null,
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
        {
          id: 'category-2',
          name: 'カテゴリニ',
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          validStartAt: null,
          validEndAt: null,
          isActive: true,
          createdAt: new Date('2024-01-02'),
          updatedAt: new Date('2024-01-02'),
        },
      ];

      // $transaction should return the results of the promises passed to it
      // Since we mocked $transaction to use Promise.all, we just need to mock the individual calls
      mockPrismaService.category.findMany.mockResolvedValue(prismaCategories);
      mockPrismaService.category.count.mockResolvedValue(2);

      const result = await repository.findAllByOrganizationId(mockOrganizationId);

      expect(result[0]).toHaveLength(2);
      expect(result[0][0].name).toBe('カテゴリイチ');
      expect(result[0][1].name).toBe('カテゴリニ');
      expect(result[1]).toBe(2); // total

      // Verify $transaction was called
      expect(mockPrismaService.$transaction).toHaveBeenCalled();

      // Verify individual methods were called
      expect(mockPrismaService.category.findMany).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
        orderBy: { createdAt: 'desc' },
      });
      expect(mockPrismaService.category.count).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
      });
    });

    it('should return empty array if no categories found', async () => {
      mockPrismaService.category.findMany.mockResolvedValue([]);
      mockPrismaService.category.count.mockResolvedValue(0);

      const result = await repository.findAllByOrganizationId(mockOrganizationId);

      expect(result).toEqual([[], 0]);
    });

    it('should find categories by search query', async () => {
      const searchQuery = 'イチ';
      mockPrismaService.category.findMany.mockResolvedValue([
        {
          id: 'category-1',
          name: 'カテゴリイチ',
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          validStartAt: null,
          validEndAt: null,
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.category.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { name: searchQuery },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].name).toBe('カテゴリイチ');
      expect(result[1]).toBe(1);

      expect(mockPrismaService.category.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          name: { contains: searchQuery },
        },
        skip: undefined,
        take: undefined,
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should find categories by generic search query q', async () => {
      const searchQuery = 'イチ';
      mockPrismaService.category.findMany.mockResolvedValue([
        {
          id: 'category-1',
          name: 'カテゴリイチ',
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          validStartAt: null,
          validEndAt: null,
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.category.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { q: searchQuery },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].name).toBe('カテゴリイチ');
      expect(result[1]).toBe(1);

      expect(mockPrismaService.category.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          name: { contains: searchQuery },
        },
        skip: undefined,
        take: undefined,
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should find categories by storeId filter', async () => {
      const storeId = 'store-1';
      mockPrismaService.category.findMany.mockResolvedValue([
        {
          id: 'category-1',
          name: 'カテゴリイチ',
          organizationId: mockOrganizationId,
          storeId: storeId,
          validStartAt: null,
          validEndAt: null,
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      ]);
      mockPrismaService.category.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeId },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[0][0].name).toBe('カテゴリイチ');
      expect(result[1]).toBe(1);

      expect(mockPrismaService.category.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          storeId: storeId,
        },
        skip: undefined,
        take: undefined,
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should find categories by storeIds filter', async () => {
      const storeIds = ['store-1', 'store-2'];
      mockPrismaService.category.findMany.mockResolvedValue([
        {
          id: 'category-1',
          name: 'カテゴリイチ',
          organizationId: mockOrganizationId,
          storeId: 'store-1',
          validStartAt: null,
          validEndAt: null,
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
        {
          id: 'category-2',
          name: 'カテゴリニ',
          organizationId: mockOrganizationId,
          storeId: 'store-2',
          validStartAt: null,
          validEndAt: null,
          isActive: true,
          createdAt: new Date('2024-01-02'),
          updatedAt: new Date('2024-01-02'),
        },
      ]);
      mockPrismaService.category.count.mockResolvedValue(2);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeIds },
      });

      expect(result[0]).toHaveLength(2);
      expect(result[0][0].name).toBe('カテゴリイチ');
      expect(result[0][1].name).toBe('カテゴリニ');
      expect(result[1]).toBe(2);

      expect(mockPrismaService.category.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          storeId: { in: storeIds },
        },
        skip: undefined,
        take: undefined,
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty array when storeIds is empty array', async () => {
      mockPrismaService.category.findMany.mockResolvedValue([]);
      mockPrismaService.category.count.mockResolvedValue(0);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeIds: [] },
      });

      expect(result).toEqual([[], 0]);

      expect(mockPrismaService.category.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          storeId: { in: [] },
        },
        skip: undefined,
        take: undefined,
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('findByNameAndOrganizationIdAndStoreId', () => {
    it('should find category by name and organizationId and storeId', async () => {
      const categoryName = 'テストカテゴリ';
      const storeId = 'store-1';
      const prismaCategory = {
        id: 'category-id-123',
        name: categoryName,
        organizationId: mockOrganizationId,
        storeId: storeId,
        validFrom: null,
        validTo: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.category.findFirst.mockResolvedValue(prismaCategory);

      const result = await repository.findByNameAndOrganizationIdAndStoreId(
        categoryName,
        mockOrganizationId,
        storeId,
      );

      expect(result).toBeDefined();
      expect(result?.name).toBe(categoryName);
      expect(mockPrismaService.category.findFirst).toHaveBeenCalledWith({
        where: {
          name: categoryName,
          organizationId: mockOrganizationId,
          storeId: storeId,
        },
      });
    });

    it('should return null if category not found', async () => {
      mockPrismaService.category.findFirst.mockResolvedValue(null);

      const result = await repository.findByNameAndOrganizationIdAndStoreId(
        'nonexistent',
        mockOrganizationId,
        'store-1',
      );

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete category by id', async () => {
      const categoryId = 'category-id-123';

      mockPrismaService.category.delete.mockResolvedValue({
        id: categoryId,
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: 'store-1',
        validFrom: null,
        validTo: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await repository.delete(categoryId);

      expect(mockPrismaService.category.delete).toHaveBeenCalledWith({
        where: { id: categoryId },
      });
    });

    it('should throw error when delete fails', async () => {
      const categoryId = 'category-id-123';
      const error = new Error('Database error');
      mockPrismaService.category.delete.mockRejectedValue(error);

      await expect(repository.delete(categoryId)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const categoryId = 'category-id-123';
      const error = { message: 'String error' };
      mockPrismaService.category.delete.mockRejectedValue(error);

      await expect(repository.delete(categoryId)).rejects.toEqual(error);
    });
  });
});
