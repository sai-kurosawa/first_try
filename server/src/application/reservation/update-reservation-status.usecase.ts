import { Inject, Injectable, NotFoundException, Logger } from '@nestjs/common';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import { ReservationMemo } from '../../domain/reservation-memo/reservation-memo.entity';
import { UpdateReservationStatusDto } from './dto/update-reservation-status.dto';
import { ReservationResponseDto } from './dto/reservation.dto';
import { Reservation, ReservationStatus } from '../../domain/reservation/reservation.entity';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class UpdateReservationStatusUseCase {
  private readonly logger = new Logger(UpdateReservationStatusUseCase.name);

  constructor(
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(RESERVATION_MEMO_REPOSITORY)
    private readonly reservationMemoRepository: ReservationMemoRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    id: string,
    dto: UpdateReservationStatusDto,
    user: UserContext,
  ): Promise<ReservationResponseDto> {
    this.logger.log(
      `Updating reservation status - id: ${id}, status: ${dto.status}, employeeId: ${user.employeeId}, organizationId: ${user.organizationId}`,
    );

    const reservation = await this.reservationRepository.findById(id);

    if (!reservation || reservation.organizationId !== user.organizationId) {
      this.logger.warn(
        `Reservation not found - id: ${id}, organizationId: ${user.organizationId}, reservationOrganizationId: ${reservation?.organizationId}`,
      );
      throw new NotFoundException('Reservation not found');
    }

    this.logger.debug(
      `Reservation found - id: ${id}, currentStatus: ${reservation.status}, storeId: ${reservation.storeId}`,
    );

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外の予約にはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(reservation.storeId)) {
      this.logger.warn(
        `Access denied - reservationId: ${id}, reservationStoreId: ${reservation.storeId}, userStoreIds: ${JSON.stringify(storeIds)}`,
      );
      throw new NotFoundException('Reservation not found');
    }

    // ステータスを日本語の名称に変換する関数
    const getStatusLabel = (status: ReservationStatus): string => {
      switch (status) {
        case ReservationStatus.NEW:
          return '新規';
        case ReservationStatus.COMPLETED:
          return '完了';
        case ReservationStatus.CANCELLED:
          return 'キャンセル（お客様都合）';
        case ReservationStatus.NO_SHOW:
          return 'キャンセル（無断）';
        default:
          return status;
      }
    };

    let updatedReservation: Reservation;
    switch (dto.status) {
      case ReservationStatus.CANCELLED:
        updatedReservation = reservation.cancel();
        break;
      case ReservationStatus.COMPLETED:
        updatedReservation = reservation.complete();
        break;
      case ReservationStatus.NO_SHOW:
        updatedReservation = reservation.noShow();
        break;
      default:
        // NEWステータスへの変更は通常のupdateメソッドを使用
        updatedReservation = reservation.update({ status: dto.status });
        break;
    }

    await this.reservationRepository.update(updatedReservation);

    const statusLabel = getStatusLabel(dto.status);
    const previousStatusLabel = getStatusLabel(reservation.status);

    this.logger.log(
      `Reservation status updated - id: ${id}, from: ${reservation.status} (${previousStatusLabel}) to: ${updatedReservation.status} (${statusLabel})`,
    );

    // ステータス変更の履歴をmemoに記録
    const memo = ReservationMemo.create({
      reservationId: reservation.id,
      createdBy: user.employeeId,
      storeId: reservation.storeId,
      organizationId: reservation.organizationId,
      content: `ステータスを「${statusLabel}」に変更しました。\n変更前: ${previousStatusLabel}`,
    });
    await this.reservationMemoRepository.create(memo);

    this.logger.debug(`Memo created for reservationId: ${id}`);

    return new ReservationResponseDto({
      id: updatedReservation.id,
      sessionId: updatedReservation.sessionId,
      customerId: updatedReservation.customerId,
      scheduleId: updatedReservation.scheduleId,
      courseId: updatedReservation.courseId,
      storeId: updatedReservation.storeId,
      organizationId: updatedReservation.organizationId,
      participantCount: updatedReservation.participantCount,
      status: updatedReservation.status,
      confirmationCode: updatedReservation.confirmationCode,
      selectedOptions: updatedReservation.selectedOptions,
      createdAt: updatedReservation.createdAt,
      updatedAt: updatedReservation.updatedAt,
    });
  }
}
