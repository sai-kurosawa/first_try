import { Injectable } from '@nestjs/common';
import { PrismaService } from '../persistence/prisma.service';
import { ReservationMemo } from '../../domain/reservation-memo/reservation-memo.entity';
import { ReservationMemoRepository } from '../../domain/reservation-memo/reservation-memo.repository';

@Injectable()
export class ReservationMemoRepositoryImpl implements ReservationMemoRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(memo: ReservationMemo): Promise<void> {
    await this.prisma.reservationMemo.create({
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
  }

  async findById(id: string): Promise<ReservationMemo | null> {
    const record = await this.prisma.reservationMemo.findUnique({
      where: { id },
    });

    if (!record) {
      return null;
    }

    return ReservationMemo.reconstitute(record);
  }

  async findByReservationId(reservationId: string): Promise<ReservationMemo[]> {
    const records = await this.prisma.reservationMemo.findMany({
      where: { reservationId },
      orderBy: { createdAt: 'desc' },
    });

    return records.map((record) => ReservationMemo.reconstitute(record));
  }

  async update(memo: ReservationMemo): Promise<void> {
    await this.prisma.reservationMemo.update({
      where: { id: memo.id },
      data: {
        content: memo.content,
        updatedAt: memo.updatedAt,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.reservationMemo.delete({
      where: { id },
    });
  }
}
