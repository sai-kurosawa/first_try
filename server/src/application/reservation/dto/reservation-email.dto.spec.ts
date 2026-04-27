import { validate } from 'class-validator';
import { SendReservationEmailDto } from './reservation-email.dto';

describe('SendReservationEmailDto', () => {
  let dto: SendReservationEmailDto;

  beforeEach(() => {
    dto = new SendReservationEmailDto();
  });

  it('should pass validation with valid data', async () => {
    dto.to = 'customer@example.com';
    dto.title = 'Test Subject';
    dto.body = 'Test Body';
    dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';
    dto.mailTemplateId = '123e4567-e89b-12d3-a456-426614174001';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should pass validation without optional mailTemplateId', async () => {
    dto.to = 'customer@example.com';
    dto.title = 'Test Subject';
    dto.body = 'Test Body';
    dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  describe('to', () => {
    it('should fail validation when to is missing', async () => {
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'to')).toBe(true);
    });

    it('should fail validation when to is not a valid email', async () => {
      dto.to = 'invalid-email';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'to')).toBe(true);
    });

    it('should pass validation with valid email', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.filter((e) => e.property === 'to')).toHaveLength(0);
    });
  });

  describe('title', () => {
    it('should fail validation when title is missing', async () => {
      dto.to = 'customer@example.com';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'title')).toBe(true);
    });

    it('should fail validation when title is empty string', async () => {
      dto.to = 'customer@example.com';
      dto.title = '';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'title')).toBe(true);
    });

    it('should pass validation with valid title', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.filter((e) => e.property === 'title')).toHaveLength(0);
    });
  });

  describe('body', () => {
    it('should fail validation when body is missing', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'body')).toBe(true);
    });

    it('should fail validation when body is empty string', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = '';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'body')).toBe(true);
    });

    it('should pass validation with valid body', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.filter((e) => e.property === 'body')).toHaveLength(0);
    });
  });

  describe('reservationId', () => {
    it('should fail validation when reservationId is missing', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'reservationId')).toBe(true);
    });

    it('should fail validation when reservationId is not a valid UUID', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = 'invalid-uuid';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'reservationId')).toBe(true);
    });

    it('should pass validation with valid UUID', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.filter((e) => e.property === 'reservationId')).toHaveLength(0);
    });
  });

  describe('mailTemplateId', () => {
    it('should pass validation when mailTemplateId is missing (optional)', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(dto);
      expect(errors.filter((e) => e.property === 'mailTemplateId')).toHaveLength(0);
    });

    it('should fail validation when mailTemplateId is not a valid UUID', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';
      dto.mailTemplateId = 'invalid-uuid';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.property === 'mailTemplateId')).toBe(true);
    });

    it('should pass validation with valid UUID', async () => {
      dto.to = 'customer@example.com';
      dto.title = 'Test Subject';
      dto.body = 'Test Body';
      dto.reservationId = '123e4567-e89b-12d3-a456-426614174000';
      dto.mailTemplateId = '123e4567-e89b-12d3-a456-426614174001';

      const errors = await validate(dto);
      expect(errors.filter((e) => e.property === 'mailTemplateId')).toHaveLength(0);
    });
  });
});
