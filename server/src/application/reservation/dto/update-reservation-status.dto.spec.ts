import { validate } from 'class-validator';
import { UpdateReservationStatusDto } from './update-reservation-status.dto';
import { ReservationStatus } from '../../../domain/reservation/reservation.entity';

describe('UpdateReservationStatusDto', () => {
  it('should be valid with CANCELLED status', async () => {
    const dto = new UpdateReservationStatusDto();
    dto.status = ReservationStatus.CANCELLED;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should be valid with COMPLETED status', async () => {
    const dto = new UpdateReservationStatusDto();
    dto.status = ReservationStatus.COMPLETED;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should be valid with NO_SHOW status', async () => {
    const dto = new UpdateReservationStatusDto();
    dto.status = ReservationStatus.NO_SHOW;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should be valid with NEW status', async () => {
    const dto = new UpdateReservationStatusDto();
    dto.status = ReservationStatus.NEW;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when status is missing', async () => {
    const dto = new UpdateReservationStatusDto();

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('status');
  });

  it('should fail validation when status is invalid', async () => {
    const dto = new UpdateReservationStatusDto();
    (dto as any).status = 'INVALID_STATUS';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('status');
  });
});
