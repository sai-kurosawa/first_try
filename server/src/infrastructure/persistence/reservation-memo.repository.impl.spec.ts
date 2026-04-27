import { Test, TestingModule } from '@nestjs/testing';
import { ReservationMemoRepositoryImpl } from './reservation-memo.repository.impl';
import { PrismaService } from './prisma.service';
import { ReservationMemo } from '../../domain/reservation-memo/reservation-memo.entity';

describe('ReservationMemoRepositoryImpl', () => {
  let repository: ReservationMemoRepositoryImpl;
  let prisma: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    const mockPrisma = {
      reservationMemo: {
        create: jest.fn().mockResolvedValue({}),
        findUnique: jest.fn(),
        findMany: jest.fn().mockResolvedValue([]),
        update: jest.fn().mockResolvedValue({}),
        delete: jest.fn().mockResolvedValue({}),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationMemoRepositoryImpl,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    repository = module.get<ReservationMemoRepositoryImpl>(ReservationMemoRepositoryImpl);
    prisma = module.get(PrismaService);
  });

  describe('create', () => {
    it('should create a reservation memo', async () => {
      const memo = ReservationMemo.create({
        reservationId: 'reservation-123',
        createdBy: 'employee-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        content: 'Test memo content',
      });

      (prisma.reservationMemo.create as jest.Mock).mockResolvedValue({
        id: memo.id,
        reservationId: memo.reservationId,
        createdBy: memo.createdBy,
        storeId: memo.storeId,
        organizationId: memo.organizationId,
        content: memo.content,
        createdAt: memo.createdAt,
        updatedAt: memo.updatedAt,
      } as any);

      await repository.create(memo);

      expect(prisma.reservationMemo.create as jest.Mock).toHaveBeenCalledWith({
        data: {
          id: memo.id,
          reservationId: memo.reservationId,
          createdBy: memo.createdBy,
          storeId: memo.storeId,
          organizationId: memo.organizationId,
          content: memo.content,
          createdAt: memo.createdAt,
          updatedAt: memo.updatedAt,
        },
      });
    });
  });

  describe('findById', () => {
    it('should find a memo by id', async () => {
      const memoId = 'memo-123';
      const prismaRecord = {
        id: memoId,
        reservationId: 'reservation-123',
        createdBy: 'employee-123',
        organizationId: 'org-123',
        content: 'Test content',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };

      (prisma.reservationMemo.findUnique as jest.Mock).mockResolvedValue(prismaRecord as any);

      const result = await repository.findById(memoId);

      expect(prisma.reservationMemo.findUnique as jest.Mock).toHaveBeenCalledWith({
        where: { id: memoId },
      });

      expect(result).not.toBeNull();
      expect(result?.id).toBe(memoId);
      expect(result?.reservationId).toBe(prismaRecord.reservationId);
      expect(result?.createdBy).toBe(prismaRecord.createdBy);
      expect(result?.content).toBe(prismaRecord.content);
    });

    it('should return null when memo not found', async () => {
      const memoId = 'memo-123';
      (prisma.reservationMemo.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await repository.findById(memoId);

      expect(result).toBeNull();
    });
  });

  describe('findByReservationId', () => {
    it('should find memos by reservation id', async () => {
      const reservationId = 'reservation-123';
      const prismaRecords = [
        {
          id: 'memo-1',
          reservationId,
          createdBy: 'employee-1',
          organizationId: 'org-123',
          content: 'Content 1',
          createdAt: new Date('2024-01-01T10:00:00Z'),
          updatedAt: new Date('2024-01-01T10:00:00Z'),
        },
        {
          id: 'memo-2',
          reservationId,
          createdBy: 'employee-2',
          organizationId: 'org-123',
          content: 'Content 2',
          createdAt: new Date('2024-01-01T09:00:00Z'),
          updatedAt: new Date('2024-01-01T09:00:00Z'),
        },
      ];

      (prisma.reservationMemo.findMany as jest.Mock).mockResolvedValue(prismaRecords as any);

      const result = await repository.findByReservationId(reservationId);

      expect(prisma.reservationMemo.findMany as jest.Mock).toHaveBeenCalledWith({
        where: { reservationId },
        orderBy: { createdAt: 'desc' },
      });

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('memo-1');
      expect(result[0].content).toBe('Content 1');
      expect(result[1].id).toBe('memo-2');
      expect(result[1].content).toBe('Content 2');
    });

    it('should return empty array when no memos found', async () => {
      const reservationId = 'reservation-123';
      (prisma.reservationMemo.findMany as jest.Mock).mockResolvedValue([]);

      const result = await repository.findByReservationId(reservationId);

      expect(result).toEqual([]);
    });
  });

  describe('update', () => {
    it('should update a reservation memo', async () => {
      const memo = ReservationMemo.create({
        reservationId: 'reservation-123',
        createdBy: 'employee-123',
        storeId: 'store-123',
        organizationId: 'org-123',
        content: 'Original content',
      });

      memo.updateContent('Updated content');

      (prisma.reservationMemo.update as jest.Mock).mockResolvedValue({
        id: memo.id,
        reservationId: memo.reservationId,
        createdBy: memo.createdBy,
        content: memo.content,
        createdAt: memo.createdAt,
        updatedAt: memo.updatedAt,
      } as any);

      await repository.update(memo);

      expect(prisma.reservationMemo.update as jest.Mock).toHaveBeenCalledWith({
        where: { id: memo.id },
        data: {
          content: memo.content,
          updatedAt: memo.updatedAt,
        },
      });
    });
  });

  describe('delete', () => {
    it('should delete a reservation memo', async () => {
      const memoId = 'memo-123';

      await repository.delete(memoId);

      expect(prisma.reservationMemo.delete as jest.Mock).toHaveBeenCalledWith({
        where: { id: memoId },
      });
    });
  });
});
