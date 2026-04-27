import { Test, TestingModule } from '@nestjs/testing';
import { ReservationRepositoryImpl } from './reservation.repository.impl';
import { PrismaService } from './prisma.service';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { Prisma } from '@prisma/client';

describe('ReservationRepositoryImpl', () => {
  let repository: ReservationRepositoryImpl;
  let mockPrismaService: {
    reservation: {
      findUnique: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
      aggregate: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const mockOrganizationId = 'org-123';
  const mockScheduleId = 'schedule-123';
  const mockCourseId = 'course-123';
  const mockStoreId = 'store-123';

  beforeEach(async () => {
    mockPrismaService = {
      reservation: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        aggregate: jest.fn(),
      },
      $transaction: jest.fn().mockImplementation((promises) => Promise.all(promises)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationRepositoryImpl,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    repository = module.get<ReservationRepositoryImpl>(ReservationRepositoryImpl);
  });

  const createMockPrismaReservation = (id: string) => ({
    id,
    sessionId: 'session-1',
    customerId: 'customer-1',
    name: '山田太郎',
    email: 'yamada@example.com',
    phone: '090-1234-5678',
    notes: 'テスト備考',
    isOptIn: true,
    scheduleId: mockScheduleId,
    courseId: mockCourseId,
    storeId: mockStoreId,
    organizationId: mockOrganizationId,
    participantCount: 2,
    status: ReservationStatus.NEW,
    confirmationCode: 'ABC123',
    selectedOptions: undefined,
    utmSource: null as string | null,
    utmMedium: null as string | null,
    utmCampaign: null as string | null,
    utmContent: null as string | null,
    utmTerm: null as string | null,
    fingerprintId: null as string | null,
    visitSessionId: null as string | null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const toReconstituteProps = (prismaRes: ReturnType<typeof createMockPrismaReservation>) => ({
    id: prismaRes.id,
    sessionId: prismaRes.sessionId,
    customerId: prismaRes.customerId,
    name: prismaRes.name,
    email: prismaRes.email,
    phone: prismaRes.phone ?? undefined,
    notes: prismaRes.notes ?? undefined,
    isOptIn: prismaRes.isOptIn,
    scheduleId: prismaRes.scheduleId,
    courseId: prismaRes.courseId,
    storeId: prismaRes.storeId,
    organizationId: prismaRes.organizationId,
    participantCount: prismaRes.participantCount,
    status: prismaRes.status,
    confirmationCode: prismaRes.confirmationCode,
    selectedOptions: prismaRes.selectedOptions,
    utmSource: prismaRes.utmSource ?? undefined,
    utmMedium: prismaRes.utmMedium ?? undefined,
    utmCampaign: prismaRes.utmCampaign ?? undefined,
    utmContent: prismaRes.utmContent ?? undefined,
    utmTerm: prismaRes.utmTerm ?? undefined,
    fingerprintId: prismaRes.fingerprintId ?? undefined,
    visitSessionId: prismaRes.visitSessionId ?? undefined,
    createdAt: prismaRes.createdAt,
    updatedAt: prismaRes.updatedAt,
  });

  describe('create', () => {
    it('should create a reservation with options', async () => {
      const reservation = Reservation.create({
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        notes: 'テスト備考',
        isOptIn: true,
        scheduleId: mockScheduleId,
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        participantCount: 2,
        selectedOptions: { option1: 'value1' },
      });

      mockPrismaService.reservation.create.mockResolvedValue({});

      await repository.create(reservation);

      expect(mockPrismaService.reservation.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: '山田太郎',
            email: 'yamada@example.com',
            notes: 'テスト備考',
            isOptIn: true,
            selectedOptions: { option1: 'value1' },
          }),
        }),
      );
    });

    it('should throw error when create fails', async () => {
      const reservation = Reservation.create({
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        scheduleId: mockScheduleId,
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        participantCount: 2,
      });

      const error = new Error('Database error');
      mockPrismaService.reservation.create.mockRejectedValue(error);

      await expect(repository.create(reservation)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const reservation = Reservation.create({
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        scheduleId: mockScheduleId,
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        participantCount: 2,
      });

      const error = { message: 'String error' };
      mockPrismaService.reservation.create.mockRejectedValue(error);

      await expect(repository.create(reservation)).rejects.toEqual(error);
    });
  });

  describe('update', () => {
    it('should update a reservation', async () => {
      const mockPrismaRes = createMockPrismaReservation('r1');
      const reservation = Reservation.reconstitute({
        ...toReconstituteProps(mockPrismaRes),
        name: '新しい名前',
      });

      mockPrismaService.reservation.update.mockResolvedValue({});

      await repository.update(reservation);

      expect(mockPrismaService.reservation.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: reservation.id },
          data: expect.objectContaining({
            name: '新しい名前',
          }),
        }),
      );
    });

    it('should update a reservation with selectedOptions', async () => {
      const mockPrismaRes = createMockPrismaReservation('r1');
      const reservation = Reservation.reconstitute({
        ...toReconstituteProps(mockPrismaRes),
        selectedOptions: { option1: 'value1' },
      });

      mockPrismaService.reservation.update.mockResolvedValue({});

      await repository.update(reservation);

      expect(mockPrismaService.reservation.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            selectedOptions: { option1: 'value1' },
          }),
        }),
      );
    });

    it('should throw error when update fails', async () => {
      const mockPrismaRes = createMockPrismaReservation('r1');
      const reservation = Reservation.reconstitute({
        ...toReconstituteProps(mockPrismaRes),
        name: '新しい名前',
      });

      const error = new Error('Database error');
      mockPrismaService.reservation.update.mockRejectedValue(error);

      await expect(repository.update(reservation)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const mockPrismaRes = createMockPrismaReservation('r1');
      const reservation = Reservation.reconstitute({
        ...toReconstituteProps(mockPrismaRes),
        name: '新しい名前',
      });

      const error = { message: 'String error' };
      mockPrismaService.reservation.update.mockRejectedValue(error);

      await expect(repository.update(reservation)).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should find a reservation and return entity', async () => {
      const mockPrismaRes = createMockPrismaReservation('r1');
      mockPrismaService.reservation.findUnique.mockResolvedValue(mockPrismaRes);

      const result = await repository.findById('r1');

      expect(result).toBeDefined();
      expect(result?.name).toBe(mockPrismaRes.name);
      expect(result?.email).toBe(mockPrismaRes.email);
      expect(result?.notes).toBe(mockPrismaRes.notes);
      expect(result?.isOptIn).toBe(mockPrismaRes.isOptIn);
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.reservation.findUnique.mockRejectedValue(error);

      await expect(repository.findById('r1')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.reservation.findUnique.mockRejectedValue(error);

      await expect(repository.findById('r1')).rejects.toEqual(error);
    });
  });

  describe('findAllByOrganizationId', () => {
    it('should return mapped reservations', async () => {
      const mockPrismaRes = createMockPrismaReservation('r1');
      mockPrismaService.reservation.findMany.mockResolvedValue([mockPrismaRes]);
      mockPrismaService.reservation.count.mockResolvedValue(1);

      const [items, total] = await repository.findAllByOrganizationId(mockOrganizationId);

      expect(items).toHaveLength(1);
      expect(items[0].id).toBe('r1');
      expect(total).toBe(1);
    });

    it('should sort by standard field', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { status: 'asc' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { status: 'asc' },
        }),
      );
    });

    it('should filter by sessionId', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { sessionId: 'session-1' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            sessionId: 'session-1',
          }),
        }),
      );
    });

    it('should filter by status', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { status: ReservationStatus.NEW },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: ReservationStatus.NEW,
          }),
        }),
      );
    });

    it('should filter by customerId', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { customerId: 'customer-1' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            customerId: 'customer-1',
          }),
        }),
      );
    });

    it('should filter by courseId', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { courseId: 'course-1' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            courseId: 'course-1',
          }),
        }),
      );
    });

    it('should filter by storeId', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeId: 'store-1' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: 'store-1',
          }),
        }),
      );
    });

    it('should filter by storeIds when storeId is not provided', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeIds: ['store-1', 'store-2'] },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: { in: ['store-1', 'store-2'] },
          }),
        }),
      );
    });

    it('should filter by empty storeIds array', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { storeIds: [] },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            storeId: { in: [] },
          }),
        }),
      );
    });

    it('should sort by courseName', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { courseName: 'asc' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { course: { name: 'asc' } },
        }),
      );
    });

    it('should sort by sessionStartAt', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { sessionStartAt: 'desc' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { session: { startAt: 'desc' } },
        }),
      );
    });

    it('should sort by customerName', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { customerName: 'asc' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: 'asc' },
        }),
      );
    });

    it('should sort by customerEmail', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { customerEmail: 'asc' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { email: 'asc' },
        }),
      );
    });

    it('should sort by customerPhone', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { customerPhone: 'asc' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { phone: 'asc' },
        }),
      );
    });

    it('should use default orderBy when not provided', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId);

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        }),
      );
    });

    it('should handle pagination', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        skip: 10,
        take: 20,
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 10,
          take: 20,
        }),
      );
    });

    it('should filter by search query (q)', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { q: 'test query' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              { name: { contains: 'test query', mode: 'insensitive' } },
              { email: { contains: 'test query', mode: 'insensitive' } },
              { phone: { contains: 'test query', mode: 'insensitive' } },
              { confirmationCode: { contains: 'test query', mode: 'insensitive' } },
              { course: { name: { contains: 'test query', mode: 'insensitive' } } },
            ]),
          }),
          include: { course: true, session: true, customer: false },
        }),
      );
    });

    it('should filter by search query with UUID format', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { q: uuid },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([{ id: { equals: uuid } }]),
          }),
          include: { course: true, session: true, customer: false },
        }),
      );
    });

    it('should filter by search query with empty string (should not add OR condition)', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { q: '   ' },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.not.objectContaining({
            OR: expect.anything(),
          }),
        }),
      );
    });

    it('should filter by startTimeFrom', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      const startTimeFrom = new Date('2024-01-15T10:00:00Z');
      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { startTimeFrom },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            session: {
              startAt: {
                gte: startTimeFrom,
              },
            },
          }),
          include: { course: true, session: true, customer: false },
        }),
      );
    });

    it('should filter by startTimeTo', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      const startTimeTo = new Date('2024-01-15T18:00:00Z');
      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { startTimeTo },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            session: {
              startAt: {
                lte: startTimeTo,
              },
            },
          }),
          include: { course: true, session: true, customer: false },
        }),
      );
    });

    it('should filter by both startTimeFrom and startTimeTo', async () => {
      mockPrismaService.reservation.findMany.mockResolvedValue([]);
      mockPrismaService.reservation.count.mockResolvedValue(0);

      const startTimeFrom = new Date('2024-01-15T10:00:00Z');
      const startTimeTo = new Date('2024-01-15T18:00:00Z');
      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { startTimeFrom, startTimeTo },
      });

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            session: {
              startAt: {
                gte: startTimeFrom,
                lte: startTimeTo,
              },
            },
          }),
          include: { course: true, session: true, customer: false },
        }),
      );
    });
  });

  describe('findBySessionId', () => {
    it('should find reservations by sessionId', async () => {
      const mockReservations = [
        createMockPrismaReservation('r1'),
        createMockPrismaReservation('r2'),
      ];
      mockPrismaService.reservation.findMany.mockResolvedValue(mockReservations);

      const result = await repository.findBySessionId('session-1');

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith({
        where: { sessionId: 'session-1' },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toHaveLength(2);
    });
  });

  describe('findByCustomerId', () => {
    it('should find reservations by customerId', async () => {
      const mockReservations = [
        createMockPrismaReservation('r1'),
        createMockPrismaReservation('r2'),
      ];
      mockPrismaService.reservation.findMany.mockResolvedValue(mockReservations);

      const result = await repository.findByCustomerId('customer-1');

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith({
        where: { customerId: 'customer-1' },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toHaveLength(2);
    });
  });

  describe('findByScheduleId', () => {
    it('should find reservations by scheduleId', async () => {
      const mockReservations = [
        createMockPrismaReservation('r1'),
        createMockPrismaReservation('r2'),
      ];
      mockPrismaService.reservation.findMany.mockResolvedValue(mockReservations);

      const result = await repository.findByScheduleId('schedule-1');

      expect(mockPrismaService.reservation.findMany).toHaveBeenCalledWith({
        where: { scheduleId: 'schedule-1' },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toHaveLength(2);
    });
  });

  describe('countBySessionId', () => {
    it('should count participants by sessionId excluding cancelled', async () => {
      mockPrismaService.reservation.aggregate.mockResolvedValue({
        _sum: { participantCount: 5 },
      });

      const result = await repository.countBySessionId('session-1');

      expect(mockPrismaService.reservation.aggregate).toHaveBeenCalledWith({
        where: {
          sessionId: 'session-1',
          status: { notIn: [ReservationStatus.CANCELLED, ReservationStatus.NO_SHOW] },
        },
        _sum: { participantCount: true },
      });
      expect(result).toBe(5);
    });

    it('should return 0 when no participants', async () => {
      mockPrismaService.reservation.aggregate.mockResolvedValue({
        _sum: { participantCount: null },
      });

      const result = await repository.countBySessionId('session-1');

      expect(result).toBe(0);
    });
  });

  describe('save', () => {
    it('should update existing reservation', async () => {
      const existingRes = createMockPrismaReservation('r1');
      const updatedRes = { ...existingRes, name: 'Updated Name' };
      mockPrismaService.reservation.findUnique.mockResolvedValue(existingRes);
      mockPrismaService.reservation.update.mockResolvedValue(updatedRes);

      const reservation = Reservation.reconstitute({
        ...toReconstituteProps(existingRes),
        name: 'Updated Name',
      });

      const result = await repository.save(reservation);

      expect(mockPrismaService.reservation.findUnique).toHaveBeenCalledWith({
        where: { id: 'r1' },
      });
      expect(mockPrismaService.reservation.update).toHaveBeenCalled();
      expect(result.name).toBe('Updated Name');
    });

    it('should create new reservation when not exists', async () => {
      mockPrismaService.reservation.findUnique.mockResolvedValue(null);
      const reservation = Reservation.create({
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        scheduleId: mockScheduleId,
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        participantCount: 2,
      });
      const createdRes = {
        id: reservation.id,
        sessionId: reservation.sessionId,
        customerId: reservation.customerId,
        name: reservation.name,
        email: reservation.email,
        phone: reservation.phone ?? null,
        notes: reservation.notes ?? null,
        isOptIn: reservation.isOptIn,
        scheduleId: reservation.scheduleId,
        courseId: reservation.courseId,
        storeId: reservation.storeId,
        organizationId: reservation.organizationId,
        participantCount: reservation.participantCount,
        status: reservation.status,
        confirmationCode: reservation.confirmationCode,
        selectedOptions: reservation.selectedOptions ?? null,
        utmSource: reservation.utmSource ?? null,
        utmMedium: reservation.utmMedium ?? null,
        utmCampaign: reservation.utmCampaign ?? null,
        utmContent: reservation.utmContent ?? null,
        utmTerm: reservation.utmTerm ?? null,
        fingerprintId: reservation.fingerprintId ?? null,
        visitSessionId: reservation.visitSessionId ?? null,
        createdAt: reservation.createdAt,
        updatedAt: reservation.updatedAt,
      };
      mockPrismaService.reservation.create.mockResolvedValue(createdRes);

      const result = await repository.save(reservation);

      expect(mockPrismaService.reservation.findUnique).toHaveBeenCalledWith({
        where: { id: reservation.id },
      });
      expect(mockPrismaService.reservation.create).toHaveBeenCalled();
      expect(result.id).toBe(reservation.id);
    });

    it('should update reservation with selectedOptions', async () => {
      const existingRes = createMockPrismaReservation('r1');
      mockPrismaService.reservation.findUnique.mockResolvedValue(existingRes);
      mockPrismaService.reservation.update.mockResolvedValue({
        ...existingRes,
        selectedOptions: { opt: 1 },
      });

      const reservation = Reservation.reconstitute({
        ...toReconstituteProps(existingRes),
        selectedOptions: { opt: 1 },
      });

      await repository.save(reservation);

      expect(mockPrismaService.reservation.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            selectedOptions: { opt: 1 },
          }),
        }),
      );
    });

    it('should update reservation without selectedOptions', async () => {
      const existingRes = createMockPrismaReservation('r1');
      mockPrismaService.reservation.findUnique.mockResolvedValue(existingRes);
      mockPrismaService.reservation.update.mockResolvedValue({
        ...existingRes,
        selectedOptions: null,
      });

      const reservation = Reservation.reconstitute({
        ...toReconstituteProps(existingRes),
        selectedOptions: undefined,
      });

      await repository.save(reservation);

      expect(mockPrismaService.reservation.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            selectedOptions: Prisma.DbNull,
          }),
        }),
      );
    });

    it('should create reservation with selectedOptions', async () => {
      mockPrismaService.reservation.findUnique.mockResolvedValue(null);
      const reservation = Reservation.create({
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        scheduleId: mockScheduleId,
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        participantCount: 2,
        selectedOptions: { opt: 1 },
      });
      mockPrismaService.reservation.create.mockResolvedValue({
        ...createMockPrismaReservation(reservation.id),
        selectedOptions: { opt: 1 },
      });

      await repository.save(reservation);

      expect(mockPrismaService.reservation.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            selectedOptions: { opt: 1 },
          }),
        }),
      );
    });

    it('should create reservation without selectedOptions', async () => {
      mockPrismaService.reservation.findUnique.mockResolvedValue(null);
      const reservation = Reservation.create({
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        scheduleId: mockScheduleId,
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        participantCount: 2,
        selectedOptions: undefined,
      });
      mockPrismaService.reservation.create.mockResolvedValue({
        ...createMockPrismaReservation(reservation.id),
        selectedOptions: null,
      });

      await repository.save(reservation);

      expect(mockPrismaService.reservation.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            selectedOptions: Prisma.DbNull,
          }),
        }),
      );
    });
  });

  describe('create with null selectedOptions', () => {
    it('should handle null selectedOptions', async () => {
      const reservation = Reservation.create({
        sessionId: 'session-1',
        customerId: 'customer-1',
        name: '山田太郎',
        email: 'yamada@example.com',
        scheduleId: mockScheduleId,
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        participantCount: 2,
        selectedOptions: undefined,
      });

      mockPrismaService.reservation.create.mockResolvedValue({});

      await repository.create(reservation);

      expect(mockPrismaService.reservation.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            selectedOptions: Prisma.DbNull,
          }),
        }),
      );
    });
  });

  describe('update with null selectedOptions', () => {
    it('should handle null selectedOptions in update', async () => {
      const mockPrismaRes = createMockPrismaReservation('r1');
      const reservation = Reservation.reconstitute({
        ...toReconstituteProps(mockPrismaRes),
        selectedOptions: undefined,
      });

      mockPrismaService.reservation.update.mockResolvedValue({});

      await repository.update(reservation);

      expect(mockPrismaService.reservation.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            selectedOptions: Prisma.DbNull,
          }),
        }),
      );
    });
  });

  describe('delete', () => {
    it('should delete a reservation', async () => {
      mockPrismaService.reservation.delete.mockResolvedValue({});

      await repository.delete('r1');

      expect(mockPrismaService.reservation.delete).toHaveBeenCalledWith({
        where: { id: 'r1' },
      });
    });

    it('should throw error when delete fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.reservation.delete.mockRejectedValue(error);

      await expect(repository.delete('r1')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.reservation.delete.mockRejectedValue(error);

      await expect(repository.delete('r1')).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should return null when reservation not found', async () => {
      mockPrismaService.reservation.findUnique.mockResolvedValue(null);

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });
  });
});
