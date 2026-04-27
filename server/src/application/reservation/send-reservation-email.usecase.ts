import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ReservationDomainService } from '../../domain/reservation/reservation-domain.service';
import { SendReservationEmailDto } from './dto/reservation-email.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';

@Injectable()
export class SendReservationEmailUseCase {
  constructor(
    private readonly reservationDomainService: ReservationDomainService,
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(dto: SendReservationEmailDto, user: UserContext): Promise<void> {
    // 権限チェック: 予約が存在し、ユーザーがアクセス可能か確認
    const reservation = await this.reservationRepository.findById(dto.reservationId);
    if (!reservation || reservation.organizationId !== user.organizationId) {
      throw new NotFoundException(`Reservation with ID ${dto.reservationId} not found`);
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);
    if (storeIds.length === 0 || !storeIds.includes(reservation.storeId)) {
      throw new NotFoundException(`Reservation with ID ${dto.reservationId} not found`);
    }

    try {
      await this.reservationDomainService.sendManualEmail({
        reservationId: dto.reservationId,
        to: dto.to,
        title: dto.title,
        body: dto.body,
        mailTemplateId: dto.mailTemplateId,
      });
    } catch (error) {
      if (error.message === 'Reservation not found') {
        throw new NotFoundException(`Reservation with ID ${dto.reservationId} not found`);
      }
      throw error;
    }
  }
}
