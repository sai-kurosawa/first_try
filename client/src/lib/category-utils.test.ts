import { categorySchema, categoryFields } from './category-utils';

describe('categorySchema', () => {
  it('should validate correct data', () => {
    const validData = {
      name: 'メニューカテゴリ',
      storeId: 'store-1',
      rank: 0,
      isActive: true,
      validStartAt: new Date('2024-01-01'),
      validEndAt: new Date('2024-12-31'),
    };
    const result = categorySchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if name is empty', () => {
    const invalidData = {
      name: '',
      storeId: 'store-1',
      isActive: true,
    };
    const result = categorySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('メニューカテゴリ名を入力してください');
    }
  });

  it('should accept any string for name', () => {
    const validData = {
      name: 'Category', // Any string is now allowed
      storeId: 'store-1',
      isActive: true,
    };
    const result = categorySchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if storeId is empty', () => {
    const invalidData = {
      name: 'メニューカテゴリ',
      storeId: '',
      isActive: true,
    };
    const result = categorySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('店舗を選択してください');
    }
  });

  it('should fail if validFrom is after validTo', () => {
    const invalidData = {
      name: 'メニューカテゴリ',
      storeId: 'store-1',
      isActive: true,
      validStartAt: new Date('2024-12-31'),
      validEndAt: new Date('2024-01-01'),
    };
    const result = categorySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        '有効期限開始日は終了日より前である必要があります',
      );
    }
  });

  it('should pass if dates are optional', () => {
    const validData = {
      name: 'メニューカテゴリ',
      storeId: 'store-1',
      rank: 0,
      isActive: true,
    };
    const result = categorySchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

describe('categoryFields', () => {
  it('should be defined correctly', () => {
    expect(categoryFields).toHaveLength(6);
    expect(categoryFields[0].name).toBe('isActive');
    expect(categoryFields[1].name).toBe('name');
    expect(categoryFields[2].name).toBe('storeId');
    expect(categoryFields[3].name).toBe('validStartAt');
    expect(categoryFields[4].name).toBe('validEndAt');
    expect(categoryFields[5].name).toBe('rank');
  });
});
