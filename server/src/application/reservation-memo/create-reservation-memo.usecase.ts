import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { ReservationMemo } from '../../domain/reservation-memo/reservation-memo.entity';
import { CreateReservationMemoDto, ReservationMemoResponseDto } from './dto/reservation-memo.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class CreateReservationMemoUseCase {
  constructor(
    @Inject(RESERVATION_MEMO_REPOSITORY)
    private readonly reservationMemoRepository: ReservationMemoRepository,
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    dto: CreateReservationMemoDto,
    user: UserContext,
  ): Promise<ReservationMemoResponseDto> {
    // 予約が存在し、アクセス権限があるか確認
    const reservation = await this.reservationRepository.findById(dto.reservationId);

    if (!reservation || reservation.organizationId !== user.organizationId) {
      throw new NotFoundException('Reservation not found');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外の予約にはアクセスできない
    if (storeIds.length === 0 || !storeIds.includes(reservation.storeId)) {
      throw new NotFoundException('Reservation not found');
    }

    const memo = ReservationMemo.create({
      reservationId: dto.reservationId,
      createdBy: user.employeeId,
      storeId: reservation.storeId,
      organizationId: reservation.organizationId,
      content: dto.content,
    });

    await this.reservationMemoRepository.create(memo);

    return new ReservationMemoResponseDto({
      id: memo.id,
      reservationId: memo.reservationId,
      createdBy: memo.createdBy,
      content: memo.content,
      createdAt: memo.createdAt,
      updatedAt: memo.updatedAt,
    });
  }
}
