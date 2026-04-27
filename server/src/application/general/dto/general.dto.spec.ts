import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  GetReservationQueryDto,
  CancelReservationDto,
  PublicReservationResponseDto,
  ValidateEmailQueryDto,
} from './general.dto';
import { ReservationStatus } from '../../../domain/reservation/reservation.entity';

describe('GetReservationQueryDto', () => {
  it('should transform and validate valid values', async () => {
    const params = { confirmationCode: 'ABC123' };
    const dto = plainToInstance(GetReservationQueryDto, params);

    expect(dto.confirmationCode).toBe('ABC123');

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should fail validation when confirmationCode is missing', async () => {
    const params = {};
    const dto = plainToInstance(GetReservationQueryDto, params);
    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const confirmationCodeError = errors.find((e) => e.property === 'confirmationCode');
    expect(confirmationCodeError).toBeDefined();
    expect(confirmationCodeError?.constraints).toHaveProperty('isNotEmpty');
  });

  it('should fail validation when confirmationCode is empty string', async () => {
    const params = { confirmationCode: '' };
    const dto = plainToInstance(GetReservationQueryDto, params);
    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const confirmationCodeError = errors.find((e) => e.property === 'confirmationCode');
    expect(confirmationCodeError).toBeDefined();
    expect(confirmationCodeError?.constraints).toHaveProperty('isNotEmpty');
  });

  it('should fail validation when confirmationCode is not a string', async () => {
    const params = { confirmationCode: 123 };
    const dto = plainToInstance(GetReservationQueryDto, params);
    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const confirmationCodeError = errors.find((e) => e.property === 'confirmationCode');
    expect(confirmationCodeError).toBeDefined();
    expect(confirmationCodeError?.constraints).toHaveProperty('isString');
  });
});

describe('CancelReservationDto', () => {
  it('should transform and validate valid values', async () => {
    const params = { confirmationCode: 'ABC123' };
    const dto = plainToInstance(CancelReservationDto, params);

    expect(dto.confirmationCode).toBe('ABC123');

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should fail validation when confirmationCode is missing', async () => {
    const params = {};
    const dto = plainToInstance(CancelReservationDto, params);
    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const confirmationCodeError = errors.find((e) => e.property === 'confirmationCode');
    expect(confirmationCodeError).toBeDefined();
    expect(confirmationCodeError?.constraints).toHaveProperty('isNotEmpty');
  });

  it('should fail validation when confirmationCode is empty string', async () => {
    const params = { confirmationCode: '' };
    const dto = plainToInstance(CancelReservationDto, params);
    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const confirmationCodeError = errors.find((e) => e.property === 'confirmationCode');
    expect(confirmationCodeError).toBeDefined();
    expect(confirmationCodeError?.constraints).toHaveProperty('isNotEmpty');
  });

  it('should fail validation when confirmationCode is not a string', async () => {
    const params = { confirmationCode: 123 };
    const dto = plainToInstance(CancelReservationDto, params);
    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const confirmationCodeError = errors.find((e) => e.property === 'confirmationCode');
    expect(confirmationCodeError).toBeDefined();
    expect(confirmationCodeError?.constraints).toHaveProperty('isString');
  });
});

describe('PublicReservationResponseDto', () => {
  it('should create instance with all properties', () => {
    const dto = new PublicReservationResponseDto({
      id: 'reservation-123',
      sessionId: 'session-123',
      name: '山田太郎',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      notes: 'テスト備考',
      isOptIn: true,
      scheduleId: 'schedule-123',
      courseId: 'course-123',
      courseName: 'ヨガクラス',
      storeId: 'store-123',
      storeName: '本店',
      organizationId: 'org-123',
      participantCount: 2,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      selectedOptions: { note: 'test' },
      sessionStartAt: new Date('2024-01-15T10:00:00Z'),
      sessionEndAt: new Date('2024-01-15T11:00:00Z'),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(dto.id).toBe('reservation-123');
    expect(dto.sessionId).toBe('session-123');
    expect(dto.name).toBe('山田太郎');
    expect(dto.email).toBe('yamada@example.com');
    expect(dto.phone).toBe('090-1234-5678');
    expect(dto.notes).toBe('テスト備考');
    expect(dto.isOptIn).toBe(true);
    expect(dto.scheduleId).toBe('schedule-123');
    expect(dto.courseId).toBe('course-123');
    expect(dto.courseName).toBe('ヨガクラス');
    expect(dto.storeId).toBe('store-123');
    expect(dto.storeName).toBe('本店');
    expect(dto.organizationId).toBe('org-123');
    expect(dto.participantCount).toBe(2);
    expect(dto.status).toBe(ReservationStatus.NEW);
    expect(dto.confirmationCode).toBe('ABC123');
    expect(dto.selectedOptions).toEqual({ note: 'test' });
    expect(dto.sessionStartAt).toEqual(new Date('2024-01-15T10:00:00Z'));
    expect(dto.sessionEndAt).toEqual(new Date('2024-01-15T11:00:00Z'));
  });

  it('should create instance with optional properties', () => {
    const dto = new PublicReservationResponseDto({
      id: 'reservation-123',
      sessionId: 'session-123',
      name: '山田太郎',
      email: 'yamada@example.com',
      isOptIn: false,
      scheduleId: 'schedule-123',
      courseId: 'course-123',
      courseName: 'ヨガクラス',
      storeId: 'store-123',
      storeName: '本店',
      organizationId: 'org-123',
      participantCount: 1,
      status: ReservationStatus.NEW,
      confirmationCode: 'ABC123',
      sessionStartAt: new Date('2024-01-15T10:00:00Z'),
      sessionEndAt: new Date('2024-01-15T11:00:00Z'),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(dto.id).toBe('reservation-123');
    expect(dto.phone).toBeUndefined();
    expect(dto.notes).toBeUndefined();
    expect(dto.selectedOptions).toBeUndefined();
  });

  it('should handle null selectedOptions', () => {
    const dto = new PublicReservationResponseDto({
      id: 'reservation-123',
      sessionId: 'session-123',
      name: '山田太郎',
      email: 'yamada@example.com',
      isOptIn: false,
      scheduleId: 'schedule-123',
      courseId: 'course-123',
      courseName: 'ヨガクラス',
      storeId: 'store-123',
      storeName: '本店',
      organizationId: 'org-123',
      participantCount: 1,
      status: ReservationStatus.CANCELLED,
      confirmationCode: 'ABC123',
      selectedOptions: null,
      sessionStartAt: new Date('2024-01-15T10:00:00Z'),
      sessionEndAt: new Date('2024-01-15T11:00:00Z'),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(dto.selectedOptions).toBeNull();
    expect(dto.status).toBe(ReservationStatus.CANCELLED);
  });
});

describe('ValidateEmailQueryDto', () => {
  it('should validate a valid email', async () => {
    const params = { email: 'test@example.com' };
    const dto = plainToInstance(ValidateEmailQueryDto, params);
    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
    expect(dto.email).toBe('test@example.com');
  });

  it('should fail validation when email is missing', async () => {
    const params = {};
    const dto = plainToInstance(ValidateEmailQueryDto, params);
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const emailError = errors.find((e) => e.property === 'email');
    expect(emailError).toBeDefined();
  });

  it('should fail validation when email is empty string', async () => {
    const params = { email: '' };
    const dto = plainToInstance(ValidateEmailQueryDto, params);
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const emailError = errors.find((e) => e.property === 'email');
    expect(emailError).toBeDefined();
  });

  it('should fail validation when email is invalid format', async () => {
    const params = { email: 'not-an-email' };
    const dto = plainToInstance(ValidateEmailQueryDto, params);
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const emailError = errors.find((e) => e.property === 'email');
    expect(emailError).toBeDefined();
    expect(emailError?.constraints).toHaveProperty('isEmail');
  });
});
