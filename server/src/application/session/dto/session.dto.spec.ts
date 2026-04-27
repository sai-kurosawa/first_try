import { validate } from 'class-validator';
import {
  CreateSessionDto,
  UpdateSessionDto,
  SessionResponseDto,
  SessionFilterDto,
  GetSessionsQueryDto,
} from './session.dto';

describe('CreateSessionDto', () => {
  it('should validate with all required fields', async () => {
    const dto = new CreateSessionDto();
    dto.scheduleId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startAt = '2024-01-01T10:00:00Z' as any;
    dto.endAt = '2024-01-01T11:00:00Z' as any;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with optional isActive field', async () => {
    const dto = new CreateSessionDto();
    dto.scheduleId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startAt = '2024-01-01T10:00:00Z' as any;
    dto.endAt = '2024-01-01T11:00:00Z' as any;
    dto.isActive = true;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation with invalid UUID for scheduleId', async () => {
    const dto = new CreateSessionDto();
    dto.scheduleId = 'invalid-uuid';
    dto.startAt = '2024-01-01T10:00:00Z' as any;
    dto.endAt = '2024-01-01T11:00:00Z' as any;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'scheduleId')).toBe(true);
  });

  it('should fail validation with invalid date string for startAt', async () => {
    const dto = new CreateSessionDto();
    dto.scheduleId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startAt = 'invalid-date' as any;
    dto.endAt = '2024-01-01T11:00:00Z' as any;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'startAt')).toBe(true);
  });
});

describe('UpdateSessionDto', () => {
  it('should validate with empty string startTime and endTime', async () => {
    const dto = new UpdateSessionDto();
    dto.startAt = '' as any;
    dto.endAt = '' as any;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with null startTime and endTime', async () => {
    const dto = new UpdateSessionDto();
    dto.startAt = null as any;
    dto.endAt = null as any;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with undefined fields', async () => {
    const dto = new UpdateSessionDto();

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with all fields set', async () => {
    const dto = new UpdateSessionDto();
    dto.startAt = '2024-01-01T10:00:00Z' as any;
    dto.endAt = '2024-01-01T11:00:00Z' as any;
    dto.isActive = true;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation with invalid date string for startAt', async () => {
    const dto = new UpdateSessionDto();
    dto.startAt = 'invalid-date' as any;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'startAt')).toBe(true);
  });
});

describe('SessionResponseDto', () => {
  it('should create instance with constructor', () => {
    const partial = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      scheduleId: '123e4567-e89b-12d3-a456-426614174001',
      courseId: '123e4567-e89b-12d3-a456-426614174002',
      storeId: '123e4567-e89b-12d3-a456-426614174003',
      organizationId: '123e4567-e89b-12d3-a456-426614174004',
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const dto = new SessionResponseDto(partial);
    expect(dto.id).toBe(partial.id);
    expect(dto.scheduleId).toBe(partial.scheduleId);
    expect(dto.courseId).toBe(partial.courseId);
    expect(dto.storeId).toBe(partial.storeId);
    expect(dto.organizationId).toBe(partial.organizationId);
    expect(dto.startAt).toBe(partial.startAt);
    expect(dto.endAt).toBe(partial.endAt);
    expect(dto.isActive).toBe(partial.isActive);
  });

  it('should create instance with optional courseName', () => {
    const partial = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      scheduleId: '123e4567-e89b-12d3-a456-426614174001',
      courseId: '123e4567-e89b-12d3-a456-426614174002',
      courseName: 'Test Course',
      storeId: '123e4567-e89b-12d3-a456-426614174003',
      organizationId: '123e4567-e89b-12d3-a456-426614174004',
      startAt: new Date('2024-01-01T10:00:00Z'),
      endAt: new Date('2024-01-01T11:00:00Z'),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const dto = new SessionResponseDto(partial);
    expect(dto.courseName).toBe(partial.courseName);
  });
});

describe('SessionFilterDto', () => {
  it('should validate with empty string startTimeFrom and startTimeTo', async () => {
    const dto = new SessionFilterDto();
    dto.storeId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startTimeFrom = '';
    dto.startTimeTo = '';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with null startTimeFrom and startTimeTo', async () => {
    const dto = new SessionFilterDto();
    dto.storeId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startTimeFrom = null as any;
    dto.startTimeTo = null as any;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when storeId is missing', async () => {
    const dto = new SessionFilterDto();

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'storeId')).toBe(true);
  });

  it('should validate with all fields set', async () => {
    const dto = new SessionFilterDto();
    dto.storeId = '123e4567-e89b-12d3-a456-426614174002';
    dto.scheduleId = '123e4567-e89b-12d3-a456-426614174000';
    dto.courseId = '123e4567-e89b-12d3-a456-426614174001';
    dto.status = 'active';
    dto.startTimeFrom = '2024-01-01T00:00:00Z';
    dto.startTimeTo = '2024-01-31T23:59:59Z';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with partial fields', async () => {
    const dto = new SessionFilterDto();
    dto.storeId = '123e4567-e89b-12d3-a456-426614174002';
    dto.scheduleId = '123e4567-e89b-12d3-a456-426614174000';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation with invalid date string for startTimeFrom', async () => {
    const dto = new SessionFilterDto();
    dto.startTimeFrom = 'invalid-date';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'startTimeFrom')).toBe(true);
  });

  it('should fail validation with invalid date string for startTimeTo', async () => {
    const dto = new SessionFilterDto();
    dto.startTimeTo = 'invalid-date';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'startTimeTo')).toBe(true);
  });
});

describe('GetSessionsQueryDto', () => {
  it('should be defined', () => {
    expect(GetSessionsQueryDto).toBeDefined();
  });
});
