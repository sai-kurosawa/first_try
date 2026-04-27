import { validate } from 'class-validator';
import {
  CreateScheduleDto,
  UpdateScheduleDto,
  ScheduleResponseDto,
  ScheduleFilterDto,
  GetSchedulesQueryDto,
} from './schedule.dto';

describe('CreateScheduleDto', () => {
  it('should validate with undefined optional date fields', async () => {
    const dto = new CreateScheduleDto();
    dto.courseId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startTime = '10:00';
    dto.endTime = '11:00';
    // optional fields are undefined by default

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with null optional date fields', async () => {
    const dto = new CreateScheduleDto();
    dto.courseId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startTime = '10:00';
    dto.endTime = '11:00';
    // @ValidateIfの条件をカバーするために、nullを設定
    dto.recurrenceStartAt = null as any;
    dto.recurrenceEndAt = null as any;

    const errors = await validate(dto);
    // nullの場合は@ValidateIfがfalseを返すので、@IsDateString()は実行されない
    expect(errors.length).toBe(0);
  });

  it('should validate with empty string optional date fields (to cover ValidateIf condition)', async () => {
    const dto = new CreateScheduleDto();
    dto.courseId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startTime = '10:00';
    dto.endTime = '11:00';
    // 空文字列を設定して@ValidateIfの条件をカバー
    (dto as any).recurrenceStartDate = '';
    (dto as any).recurrenceEndDate = '';

    const errors = await validate(dto);
    // 空文字列の場合は@ValidateIfがfalseを返すので、@IsDateString()は実行されない
    expect(errors.length).toBe(0);
  });

  it('should validate with all optional fields set', async () => {
    const dto = new CreateScheduleDto();
    dto.courseId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startTime = '10:00';
    dto.endTime = '11:00';
    dto.recurrencePattern = 'DAILY';
    dto.recurrenceStartAt = '2024-01-01T10:00:00Z' as any;
    dto.recurrenceEndAt = '2024-01-31T10:00:00Z' as any;
    dto.recurrenceCount = 10;
    dto.exceptionDates = '2024-01-15,2024-01-20';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation with invalid UUID for courseId', async () => {
    const dto = new CreateScheduleDto();
    dto.courseId = 'invalid-uuid';
    dto.startTime = '2024-01-01T10:00:00Z' as any;
    dto.endTime = '2024-01-01T11:00:00Z' as any;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'courseId')).toBe(true);
  });

  it('should fail validation with invalid date string for startTime', async () => {
    const dto = new CreateScheduleDto();
    dto.courseId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startTime = 'invalid-date' as any;
    dto.endTime = '2024-01-01T11:00:00Z' as any;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'startTime')).toBe(true);
  });

  it('should fail validation with recurrenceCount less than 1', async () => {
    const dto = new CreateScheduleDto();
    dto.courseId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startTime = '2024-01-01T10:00:00Z' as any;
    dto.endTime = '2024-01-01T11:00:00Z' as any;
    dto.recurrenceCount = 0;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'recurrenceCount')).toBe(true);
  });
});

describe('UpdateScheduleDto', () => {
  it('should validate with empty string optional date fields', async () => {
    const dto = new UpdateScheduleDto();
    dto.startTime = '' as any;
    dto.endTime = '' as any;
    dto.recurrenceEndAt = '' as any;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with null optional date fields', async () => {
    const dto = new UpdateScheduleDto();
    dto.startTime = null as any;
    dto.endTime = null as any;
    dto.recurrenceEndAt = null as any;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with undefined fields', async () => {
    const dto = new UpdateScheduleDto();

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with all fields set', async () => {
    const dto = new UpdateScheduleDto();
    dto.courseId = '123e4567-e89b-12d3-a456-426614174000';
    dto.startTime = '10:00';
    dto.endTime = '11:00';
    dto.recurrencePattern = 'DAILY';
    dto.recurrenceStartAt = '2024-01-01T10:00:00Z' as any;
    dto.recurrenceEndAt = '2024-01-31T10:00:00Z' as any;
    dto.recurrenceCount = 10;
    dto.exceptionDates = '2024-01-15,2024-01-20';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation with invalid UUID for courseId', async () => {
    const dto = new UpdateScheduleDto();
    dto.courseId = 'invalid-uuid';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'courseId')).toBe(true);
  });

  it('should fail validation with invalid date string for startTime', async () => {
    const dto = new UpdateScheduleDto();
    dto.startTime = 'invalid-date' as any;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'startTime')).toBe(true);
  });

  it('should fail validation with recurrenceCount less than 1', async () => {
    const dto = new UpdateScheduleDto();
    dto.recurrenceCount = 0;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'recurrenceCount')).toBe(true);
  });
});

describe('ScheduleResponseDto', () => {
  it('should create instance with constructor', () => {
    const partial = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      courseId: '123e4567-e89b-12d3-a456-426614174001',
      storeId: '123e4567-e89b-12d3-a456-426614174002',
      courseName: 'Test Course',
      organizationId: '123e4567-e89b-12d3-a456-426614174003',
      startTime: '10:00',
      endTime: '11:00',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const dto = new ScheduleResponseDto(partial);
    expect(dto.id).toBe(partial.id);
    expect(dto.courseId).toBe(partial.courseId);
    expect(dto.storeId).toBe(partial.storeId);
    expect(dto.courseName).toBe(partial.courseName);
    expect(dto.organizationId).toBe(partial.organizationId);
    expect(dto.startTime).toBe(partial.startTime);
    expect(dto.endTime).toBe(partial.endTime);
  });

  it('should create instance with optional fields', () => {
    const partial = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      courseId: '123e4567-e89b-12d3-a456-426614174001',
      storeId: '123e4567-e89b-12d3-a456-426614174002',
      courseName: 'Test Course',
      organizationId: '123e4567-e89b-12d3-a456-426614174003',
      startTime: '10:00',
      endTime: '11:00',
      recurrencePattern: 'DAILY',
      recurrenceEndAt: new Date('2024-01-31T10:00:00Z'),
      recurrenceCount: 10,
      exceptionDates: '2024-01-15,2024-01-20',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const dto = new ScheduleResponseDto(partial);
    expect(dto.recurrencePattern).toBe(partial.recurrencePattern);
    expect(dto.recurrenceEndAt).toBe(partial.recurrenceEndAt);
    expect(dto.recurrenceCount).toBe(partial.recurrenceCount);
    expect(dto.exceptionDates).toBe(partial.exceptionDates);
  });
});

describe('ScheduleFilterDto', () => {
  it('should fail validation when storeId is missing', async () => {
    const dto = new ScheduleFilterDto();

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'storeId')).toBe(true);
  });

  it('should validate with all fields set', async () => {
    const dto = new ScheduleFilterDto();
    dto.courseId = '123e4567-e89b-12d3-a456-426614174000';
    dto.storeId = '123e4567-e89b-12d3-a456-426614174001';
    dto.isActive = true;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with partial fields', async () => {
    const dto = new ScheduleFilterDto();
    dto.storeId = '123e4567-e89b-12d3-a456-426614174001';
    dto.courseId = '123e4567-e89b-12d3-a456-426614174000';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with isActive false', async () => {
    const dto = new ScheduleFilterDto();
    dto.storeId = '123e4567-e89b-12d3-a456-426614174001';
    dto.isActive = false;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });
});

describe('GetSchedulesQueryDto', () => {
  it('should be defined', () => {
    expect(GetSchedulesQueryDto).toBeDefined();
  });
});
