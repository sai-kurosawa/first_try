import {
  Inject,
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ScheduleRepository, SCHEDULE_REPOSITORY } from '../../domain/schedule/schedule.repository';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class DeleteScheduleUseCase {
  constructor(
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, user: UserContext): Promise<void> {
    const schedule = await this.scheduleRepository.findById(id);

    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }

    if (schedule.organizationId !== user.organizationId) {
      throw new ForbiddenException('You do not have access to this schedule');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外のメニュースケジュールにはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(schedule.storeId)) {
      throw new NotFoundException('Schedule not found');
    }

    // 関連する予約を確認
    const reservations = await this.reservationRepository.findByScheduleId(id);
    if (reservations.length > 0) {
      throw new BadRequestException(
        'このスケジュールには予約が存在するため削除できません。先に予約を削除してください。',
      );
    }

    // 関連する予約枠を取得
    const sessions = await this.sessionRepository.findByScheduleId(id, user.organizationId);

    // 予約がない予約枠を削除
    for (const session of sessions) {
      await this.sessionRepository.delete(session.id);
    }

    // スケジュールを削除
    await this.scheduleRepository.delete(id);
  }
}
