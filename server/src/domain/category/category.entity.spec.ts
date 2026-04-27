import { Category } from './category.entity';

describe('Category Entity', () => {
  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-1';

  describe('create', () => {
    it('should create a new category with required fields', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      expect(category.id).toBeDefined();
      expect(category.name).toBe('テストカテゴリ');
      expect(category.organizationId).toBe(mockOrganizationId);
      expect(category.validStartAt).toBeNull();
      expect(category.validEndAt).toBeNull();
      expect(category.isActive).toBe(true);
      expect(category.createdAt).toBeInstanceOf(Date);
      expect(category.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a category with all fields', () => {
      const validStartAt = new Date('2024-01-01');
      const validEndAt = new Date('2024-12-31');
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        validStartAt,
        validEndAt,
        isActive: false,
      });

      expect(category.name).toBe('テストカテゴリ');
      expect(category.validStartAt).toEqual(validStartAt);
      expect(category.validEndAt).toEqual(validEndAt);
      expect(category.isActive).toBe(false);
    });

    it('should trim category name', () => {
      const category = Category.create({
        name: '  テストカテゴリ  ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      expect(category.name).toBe('テストカテゴリ');
    });

    it('should throw error when name is empty', () => {
      expect(() => {
        Category.create({
          name: '',
          organizationId: mockOrganizationId,
          storeId: mockStoreId,
        });
      }).toThrow('Category name cannot be empty');
    });

    it('should throw error when name is only whitespace', () => {
      expect(() => {
        Category.create({
          name: '   ',
          organizationId: mockOrganizationId,
          storeId: mockStoreId,
        });
      }).toThrow('Category name cannot be empty');
    });

    it('should throw error when name is too long', () => {
      const longName = 'ア'.repeat(256);
      expect(() => {
        Category.create({
          name: longName,
          organizationId: mockOrganizationId,
          storeId: mockStoreId,
        });
      }).toThrow('Category name must be less than 255 characters');
    });

    it('should accept any string for name', () => {
      const category = Category.create({
        name: 'テスト123',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      expect(category.name).toBe('テスト123');
    });

    it('should throw error when validStartAt is after validEndAt', () => {
      const validStartAt = new Date('2024-12-31');
      const validEndAt = new Date('2024-01-01');
      expect(() => {
        Category.create({
          name: 'テストカテゴリ',
          organizationId: mockOrganizationId,
          storeId: mockStoreId,
          validStartAt,
          validEndAt,
        });
      }).toThrow('Valid start date must be before valid end date');
    });

    it('should default isActive to true when not provided', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      expect(category.isActive).toBe(true);
    });

    it('should default rank to 0 when not provided', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      expect(category.rank).toBe(0);
    });

    it('should create category with rank', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        rank: 10,
      });

      expect(category.rank).toBe(10);
    });
  });

  describe('update', () => {
    it('should update category name', () => {
      const category = Category.create({
        name: 'オリジナル',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const updatedCategory = category.update({ name: 'アップデート' });

      expect(updatedCategory.name).toBe('アップデート');
      expect(updatedCategory.organizationId).toBe(mockOrganizationId);
      expect(updatedCategory.updatedAt.getTime()).toBeGreaterThanOrEqual(
        category.updatedAt.getTime(),
      );
    });

    it('should update validStartAt and validEndAt', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const validStartAt = new Date('2024-01-01');
      const validEndAt = new Date('2024-12-31');
      const updatedCategory = category.update({ validStartAt, validEndAt });

      expect(updatedCategory.validStartAt).toEqual(validStartAt);
      expect(updatedCategory.validEndAt).toEqual(validEndAt);
    });

    it('should update isActive', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        isActive: true,
      });
      const updatedCategory = category.update({ isActive: false });

      expect(updatedCategory.isActive).toBe(false);
    });

    it('should clear validStartAt and validEndAt when set to null', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        validStartAt: new Date('2024-01-01'),
        validEndAt: new Date('2024-12-31'),
      });
      const updatedCategory = category.update({ validStartAt: null, validEndAt: null });

      expect(updatedCategory.validStartAt).toBeNull();
      expect(updatedCategory.validEndAt).toBeNull();
    });

    it('should throw error when updating with empty name', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      expect(() => {
        category.update({ name: '' });
      }).toThrow('Category name cannot be empty');
    });

    it('should throw error when updating with name that is too long', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const longName = 'ア'.repeat(256);
      expect(() => {
        category.update({ name: longName });
      }).toThrow('Category name must be less than 255 characters');
    });

    it('should accept any string when updating name', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const updated = category.update({ name: 'テスト123' });
      expect(updated.name).toBe('テスト123');
    });

    it('should throw error when updating with invalid date range', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const validStartAt = new Date('2024-12-31');
      const validEndAt = new Date('2024-01-01');
      expect(() => {
        category.update({ validStartAt, validEndAt });
      }).toThrow('Valid start date must be before valid end date');
    });

    it('should update rank', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        rank: 0,
      });
      const updatedCategory = category.update({ rank: 5 });

      expect(updatedCategory.rank).toBe(5);
      expect(updatedCategory.name).toBe('テストカテゴリ');
    });

    it('should keep rank when not updating', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        rank: 10,
      });
      const updatedCategory = category.update({ name: 'アップデート' });

      expect(updatedCategory.rank).toBe(10);
      expect(updatedCategory.name).toBe('アップデート');
    });
  });

  describe('updateName', () => {
    it('should update only the name', () => {
      const category = Category.create({
        name: 'オリジナル',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const updatedCategory = category.updateName('アップデート');

      expect(updatedCategory.name).toBe('アップデート');
      expect(updatedCategory.organizationId).toBe(mockOrganizationId);
    });
  });

  describe('reconstitute', () => {
    it('should reconstruct a category from persistence', () => {
      const now = new Date();
      const validStartAt = new Date('2024-01-01');
      const validEndAt = new Date('2024-12-31');
      const category = Category.reconstitute({
        id: 'test-id',
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        rank: 0,
        validStartAt,
        validEndAt,
        isActive: false,
        createdAt: now,
        updatedAt: now,
      });

      expect(category.id).toBe('test-id');
      expect(category.name).toBe('テストカテゴリ');
      expect(category.organizationId).toBe(mockOrganizationId);
      expect(category.rank).toBe(0);
      expect(category.validStartAt).toEqual(validStartAt);
      expect(category.validEndAt).toEqual(validEndAt);
      expect(category.isActive).toBe(false);
      expect(category.createdAt).toEqual(now);
      expect(category.updatedAt).toEqual(now);
    });

    it('should reconstruct a category with rank', () => {
      const now = new Date();
      const category = Category.reconstitute({
        id: 'test-id',
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        rank: 5,
        validStartAt: null,
        validEndAt: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });

      expect(category.id).toBe('test-id');
      expect(category.name).toBe('テストカテゴリ');
      expect(category.rank).toBe(5);
    });
  });

  describe('getters', () => {
    it('should return rank', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        rank: 3,
      });

      expect(category.rank).toBe(3);
    });

    it('should return storeId', () => {
      const category = Category.create({
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      expect(category.storeId).toBe(mockStoreId);
    });

    it('should return all getters', () => {
      const now = new Date();
      const validStartAt = new Date('2024-01-01');
      const validEndAt = new Date('2024-12-31');
      const category = Category.reconstitute({
        id: 'test-id',
        name: 'テストカテゴリ',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        rank: 5,
        validStartAt,
        validEndAt,
        isActive: false,
        createdAt: now,
        updatedAt: now,
      });

      expect(category.id).toBe('test-id');
      expect(category.name).toBe('テストカテゴリ');
      expect(category.organizationId).toBe(mockOrganizationId);
      expect(category.storeId).toBe(mockStoreId);
      expect(category.rank).toBe(5);
      expect(category.validStartAt).toEqual(validStartAt);
      expect(category.validEndAt).toEqual(validEndAt);
      expect(category.isActive).toBe(false);
      expect(category.createdAt).toEqual(now);
      expect(category.updatedAt).toEqual(now);
    });
  });
});
