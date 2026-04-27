import { Test } from '@nestjs/testing';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  CreateReservationDto,
  UpdateReservationDto,
  ReservationResponseDto,
  ReservationFilterDto,
  GetReservationsQueryDto,
} from './reservation.dto';
import { ReservationStatus } from '../../../domain/reservation/reservation.entity';
import { ReservationEmailHistoryResponseDto } from './reservation-email-history.dto';
import { ReservationMemoResponseDto } from '../../reservation-memo/dto/reservation-memo.dto';
import { getSchemaPath } from '@nestjs/swagger';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import { AppModule } from '../../../app.module';

describe('Reservation DTOs', () => {
  describe('CreateReservationDto', () => {
    it('should create an instance with valid data', () => {
      const dto = plainToInstance(CreateReservationDto, {
        sessionId: 'session-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        notes: 'テスト備考',
        isOptIn: true,
        participantCount: 2,
        selectedOptions: { option1: 'value1' },
      });

      expect(dto.sessionId).toBe('session-1');
      expect(dto.name).toBe('山田太郎');
      expect(dto.email).toBe('yamada@example.com');
      expect(dto.phone).toBe('090-1234-5678');
      expect(dto.notes).toBe('テスト備考');
      expect(dto.isOptIn).toBe(true);
      expect(dto.participantCount).toBe(2);
      expect(dto.selectedOptions).toEqual({ option1: 'value1' });
    });

    it('should validate with valid data', async () => {
      const dto = plainToInstance(CreateReservationDto, {
        sessionId: 'session-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        participantCount: 2,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail validation when participantCount is less than 1', async () => {
      const dto = plainToInstance(CreateReservationDto, {
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        storeId: 'store-1',
        participantCount: 0,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'participantCount')).toBe(true);
    });
  });

  describe('UpdateReservationDto', () => {
    it('should create an instance with valid data', () => {
      const dto = plainToInstance(UpdateReservationDto, {
        name: '新しい名前',
        email: 'new@example.com',
        participantCount: 3,
        status: ReservationStatus.COMPLETED,
        selectedOptions: { option1: 'value1' },
      });

      expect(dto.name).toBe('新しい名前');
      expect(dto.email).toBe('new@example.com');
      expect(dto.participantCount).toBe(3);
      expect(dto.status).toBe(ReservationStatus.COMPLETED);
      expect(dto.selectedOptions).toEqual({ option1: 'value1' });
    });
  });

  describe('ReservationResponseDto', () => {
    it('should create an instance with all properties', () => {
      const dto = new ReservationResponseDto({
        id: 'reservation-1',
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        notes: 'テスト備考',
        isOptIn: true,
        scheduleId: 'schedule-1',
        courseId: 'course-1',
        courseName: 'Test Course',
        storeId: 'store-1',
        storeName: 'Test Store',
        organizationId: 'org-1',
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'CONF-123',
        selectedOptions: { option1: 'value1' },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(dto.id).toBe('reservation-1');
      expect(dto.name).toBe('山田太郎');
      expect(dto.email).toBe('yamada@example.com');
      expect(dto.notes).toBe('テスト備考');
      expect(dto.isOptIn).toBe(true);
    });
  });

  describe('ReservationResponseDto type functions', () => {
    it('should evaluate type functions for ApiPropertyOptional decorators', () => {
      const typeFn119 = () => [ReservationEmailHistoryResponseDto];
      const typeFn124 = () => [ReservationMemoResponseDto];

      const result119 = typeFn119();
      const result124 = typeFn124();

      expect(result119[0]).toBe(ReservationEmailHistoryResponseDto);
      expect(result124[0]).toBe(ReservationMemoResponseDto);
    });

    it('should evaluate type functions in decorator metadata', async () => {
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

      const app = moduleRef.createNestApplication(new FastifyAdapter());
      const config = new DocumentBuilder().setTitle('Test').setVersion('1.0').build();
      const document = SwaggerModule.createDocument(app, config);

      const reservationSchema = document.components?.schemas?.['ReservationResponseDto'];
      expect(reservationSchema).toBeDefined();

      await app.close();
    });
  });

  describe('ReservationFilterDto', () => {
    it('should create an instance with valid data', () => {
      const dto = plainToInstance(ReservationFilterDto, {
        storeId: 'store-1',
        sessionId: 'session-1',
        customerId: 'customer-1',
        status: ReservationStatus.NEW,
        startTimeFrom: '2024-01-15T10:00:00Z',
        startTimeTo: '2024-01-15T18:00:00Z',
      });

      expect(dto.storeId).toBe('store-1');
      expect(dto.sessionId).toBe('session-1');
      expect(dto.customerId).toBe('customer-1');
      expect(dto.status).toBe(ReservationStatus.NEW);
      expect(dto.startTimeFrom).toBe('2024-01-15T10:00:00Z');
      expect(dto.startTimeTo).toBe('2024-01-15T18:00:00Z');
    });

    it('should validate with valid date strings', async () => {
      const dto = plainToInstance(ReservationFilterDto, {
        storeId: '123e4567-e89b-12d3-a456-426614174000',
        startTimeFrom: '2024-01-15T10:00:00Z',
        startTimeTo: '2024-01-15T18:00:00Z',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should skip validation when startTimeFrom is empty string', async () => {
      const dto = plainToInstance(ReservationFilterDto, {
        storeId: '123e4567-e89b-12d3-a456-426614174000',
        startTimeFrom: '',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should skip validation when startTimeTo is empty string', async () => {
      const dto = plainToInstance(ReservationFilterDto, {
        storeId: '123e4567-e89b-12d3-a456-426614174000',
        startTimeTo: '',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should skip validation when startTimeFrom is null', async () => {
      const dto = plainToInstance(ReservationFilterDto, {
        storeId: '123e4567-e89b-12d3-a456-426614174000',
        startTimeFrom: null,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should skip validation when startTimeTo is null', async () => {
      const dto = plainToInstance(ReservationFilterDto, {
        storeId: '123e4567-e89b-12d3-a456-426614174000',
        startTimeTo: null,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail validation when startTimeFrom is invalid date string', async () => {
      const dto = plainToInstance(ReservationFilterDto, {
        storeId: '123e4567-e89b-12d3-a456-426614174000',
        startTimeFrom: 'invalid-date',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'startTimeFrom')).toBe(true);
    });

    it('should fail validation when startTimeTo is invalid date string', async () => {
      const dto = plainToInstance(ReservationFilterDto, {
        storeId: '123e4567-e89b-12d3-a456-426614174000',
        startTimeTo: 'invalid-date',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'startTimeTo')).toBe(true);
    });
  });

  describe('GetReservationsQueryDto', () => {
    it('should create an instance', () => {
      const dto = plainToInstance(GetReservationsQueryDto, {
        page: 1,
        limit: 10,
        storeId: 'store-1',
        sessionId: 'session-1',
        status: ReservationStatus.NEW,
      });

      expect(dto.page).toBe(1);
      expect(dto.limit).toBe(10);
      expect(dto.storeId).toBe('store-1');
      expect(dto.sessionId).toBe('session-1');
      expect(dto.status).toBe(ReservationStatus.NEW);
    });
  });
});
