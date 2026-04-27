import { validate } from 'class-validator';
import { CreateCategoryDto, UpdateCategoryDto } from './category.dto';

describe('Category DTOs', () => {
  describe('CreateCategoryDto', () => {
    it('should validate a valid category DTO', async () => {
      const dto = new CreateCategoryDto();
      dto.name = 'テストカテゴリ';
      dto.storeId = 'store-1';
      dto.validStartAt = '2024-01-01T00:00:00Z';
      dto.validEndAt = '2024-12-31T23:59:59Z';
      dto.isActive = true;

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should validate category with only required fields', async () => {
      const dto = new CreateCategoryDto();
      dto.name = 'テストカテゴリ';
      dto.storeId = 'store-1';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail validation when name is empty', async () => {
      const dto = new CreateCategoryDto();
      dto.name = '';
      dto.storeId = 'store-1';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('name');
    });

    it('should accept any string for name', async () => {
      const dto = new CreateCategoryDto();
      dto.name = 'テスト123';
      dto.storeId = 'store-1';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail validation when name is too long', async () => {
      const dto = new CreateCategoryDto();
      dto.name = 'ア'.repeat(256);
      dto.storeId = 'store-1';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'name')).toBe(true);
    });

    it('should fail validation when validStartAt is not a valid date string', async () => {
      const dto = new CreateCategoryDto();
      dto.name = 'テストカテゴリ';
      dto.storeId = 'store-1';
      dto.validStartAt = 'invalid-date';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'validStartAt')).toBe(true);
    });

    it('should fail validation when validEndAt is not a valid date string (when validStartAt is also provided)', async () => {
      const dto = new CreateCategoryDto();
      dto.name = 'テストカテゴリ';
      dto.storeId = 'store-1';
      dto.validStartAt = '2024-01-01T00:00:00Z';
      dto.validEndAt = 'invalid-date';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'validEndAt')).toBe(true);
    });

    it('should validate when validStartAt and validEndAt are both provided', async () => {
      const dto = new CreateCategoryDto();
      dto.name = 'テストカテゴリ';
      dto.storeId = 'store-1';
      dto.validStartAt = '2024-01-01T00:00:00Z';
      dto.validEndAt = '2024-12-31T23:59:59Z';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should validate with empty string validFrom and validTo', async () => {
      const dto = new CreateCategoryDto();
      dto.name = 'テストカテゴリ';
      dto.storeId = 'store-1';
      dto.validStartAt = '';
      dto.validEndAt = '';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should validate with null validStartAt and validEndAt', async () => {
      const dto = new CreateCategoryDto();
      dto.name = 'テストカテゴリ';
      dto.storeId = 'store-1';
      dto.validStartAt = null as any;
      dto.validEndAt = null as any;

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
  });

  describe('UpdateCategoryDto', () => {
    it('should validate a valid update DTO', async () => {
      const dto = new UpdateCategoryDto();
      dto.name = 'アップデート';
      dto.validStartAt = '2024-01-01T00:00:00Z';
      dto.validEndAt = '2024-12-31T23:59:59Z';
      dto.isActive = false;

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should validate empty DTO (all fields optional)', async () => {
      const dto = new UpdateCategoryDto();

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should accept any string for name', async () => {
      const dto = new UpdateCategoryDto();
      dto.name = 'テスト123';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should validate when validStartAt and validEndAt are both provided', async () => {
      const dto = new UpdateCategoryDto();
      dto.validStartAt = '2024-01-01T00:00:00Z';
      dto.validEndAt = '2024-12-31T23:59:59Z';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should validate when validStartAt is null', async () => {
      const dto = new UpdateCategoryDto();
      dto.validStartAt = null;

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should validate when validEndAt is null', async () => {
      const dto = new UpdateCategoryDto();
      dto.validEndAt = null;

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should validate with empty string validFrom and validTo', async () => {
      const dto = new UpdateCategoryDto();
      dto.validStartAt = '';
      dto.validEndAt = '';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
  });
});
