import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  PaginationQueryDto,
  PaginatedResponseDto,
  ApiPaginatedResponse,
  GetPaginatedResponse,
} from './pagination.dto';

describe('PaginationQueryDto', () => {
  it('should transform and validate valid values', async () => {
    const params = { page: '2', limit: '20', sort: 'name', order: 'asc', q: 'test' };
    const dto = plainToInstance(PaginationQueryDto, params);

    expect(dto.page).toBe(2);
    expect(dto.limit).toBe(20);
    expect(dto.sort).toBe('name');
    expect(dto.order).toBe('asc');
    expect(dto.q).toBe('test');

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should use default values when params are missing', async () => {
    const params = {};
    const dto = plainToInstance(PaginationQueryDto, params);

    expect(dto.page).toBe(1);
    expect(dto.limit).toBe(10);
    expect(dto.sort).toBe('createdAt');
    expect(dto.order).toBe('desc');
    expect(dto.q).toBeUndefined();

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should fail validation for invalid page (min)', async () => {
    const params = { page: 0 };
    const dto = plainToInstance(PaginationQueryDto, params);
    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const pageError = errors.find((e) => e.property === 'page');
    expect(pageError).toBeDefined();
    expect(pageError?.constraints).toHaveProperty('min');
  });

  it('should fail validation for invalid limit (min)', async () => {
    const params = { limit: 0 };
    const dto = plainToInstance(PaginationQueryDto, params);
    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const limitError = errors.find((e) => e.property === 'limit');
    expect(limitError).toBeDefined();
    expect(limitError?.constraints).toHaveProperty('min');
  });
});

describe('PaginatedResponseDto', () => {
  it('should hold items and total', () => {
    const dto = new PaginatedResponseDto<string>();
    dto.items = ['a', 'b'];
    dto.total = 2;

    expect(dto.items).toEqual(['a', 'b']);
    expect(dto.total).toBe(2);
  });
});

describe('ApiPaginatedResponse', () => {
  class MockModel {}

  it('should return a decorator', () => {
    const decorator = ApiPaginatedResponse(MockModel);
    expect(decorator).toBeDefined();
  });

  it('should use cache in GetPaginatedResponse', () => {
    const class1 = GetPaginatedResponse(MockModel);
    const class2 = GetPaginatedResponse(MockModel);

    expect(class1).toBe(class2);
  });
});
