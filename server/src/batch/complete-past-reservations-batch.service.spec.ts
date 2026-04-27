import { Test, TestingModule } from '@nestjs/testing';
import { CompletePastReservationsBatchService } from './complete-past-reservations-batch.service';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { ReservationStatus } from '../domain/reservation/reservation.entity';

describe('CompletePastReservationsBatchService', () => {
  let service: CompletePastReservationsBatchService;
  let prisma: {
    reservation: {
      findMany: jest.Mock;
      update: jest.Mock;
    };
  };

  const mockNow = new Date('2026-02-19T12:00:00Z');

  beforeEach(async () => {
    jest.useFakeTimers();
    jest.setSystemTime(mockNow);

    prisma = {
      reservation: {
        findMany: jest.fn().mockResolvedValue([]),
        update: jest.fn().mockResolvedValue({}),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompletePastReservationsBatchService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<CompletePastReservationsBatchService>(
      CompletePastReservationsBatchService,
    );
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should return success with 0 updates when no target reservations', async () => {
    prisma.reservation.findMany.mockResolvedValue([]);

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.updatedCount).toBe(0);
    expect(result.errorCount).toBe(0);
    expect(result.duration).toBeGreaterThanOrEqual(0);
    expect(prisma.reservation.findMany).toHaveBeenCalledWith({
      where: {
        status: ReservationStatus.NEW,
        session: {
          endAt: { lt: mockNow },
        },
      },
      include: {
        session: { select: { endAt: true } },
      },
    });
  });

  it('should update NEW reservations with past session end time to COMPLETED', async () => {
    const pastEndAt = new Date('2026-02-19T10:00:00Z');
    const mockReservations = [
      {
        id: 'reservation-1',
        status: ReservationStatus.NEW,
        session: { endAt: pastEndAt },
      },
      {
        id: 'reservation-2',
        status: ReservationStatus.NEW,
        session: { endAt: pastEndAt },
      },
    ];

    prisma.reservation.findMany.mockResolvedValue(mockReservations);

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.updatedCount).toBe(2);
    expect(result.errorCount).toBe(0);
    expect(prisma.reservation.update).toHaveBeenCalledTimes(2);
    expect(prisma.reservation.update).toHaveBeenCalledWith({
      where: { id: 'reservation-1' },
      data: {
        status: ReservationStatus.COMPLETED,
        updatedAt: mockNow,
      },
    });
    expect(prisma.reservation.update).toHaveBeenCalledWith({
      where: { id: 'reservation-2' },
      data: {
        status: ReservationStatus.COMPLETED,
        updatedAt: mockNow,
      },
    });
  });

  it('should count errors when individual update fails', async () => {
    const pastEndAt = new Date('2026-02-19T10:00:00Z');
    const mockReservations = [
      {
        id: 'reservation-1',
        status: ReservationStatus.NEW,
        session: { endAt: pastEndAt },
      },
      {
        id: 'reservation-2',
        status: ReservationStatus.NEW,
        session: { endAt: pastEndAt },
      },
    ];

    prisma.reservation.findMany.mockResolvedValue(mockReservations);
    prisma.reservation.update
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new Error('DB error'));

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.updatedCount).toBe(1);
    expect(result.errorCount).toBe(1);
  });

  it('should return failure when findMany throws', async () => {
    prisma.reservation.findMany.mockRejectedValue(new Error('Connection error'));

    const result = await service.execute();

    expect(result.success).toBe(false);
    expect(result.updatedCount).toBe(0);
    expect(result.errorCount).toBe(1);
  });
});
