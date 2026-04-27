import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { Session } from '../../domain/session/session.entity';
import { CreateSessionDto, SessionResponseDto } from './dto/session.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class CreateSessionUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(dto: CreateSessionDto, user: UserContext): Promise<SessionResponseDto> {
    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // scheduleIdからstoreIdとcourseIdを取得
    const schedule = await this.scheduleRepository.findById(dto.scheduleId);
    if (!schedule) {
      throw new NotFoundException(`Schedule with id ${dto.scheduleId} not found`);
    }
    if (schedule.organizationId !== user.organizationId) {
      throw new NotFoundException(`Schedule with id ${dto.scheduleId} not found`);
    }

    // ログインユーザーの所属店舗以外のスケジュールにはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(schedule.storeId)) {
      throw new NotFoundException(`Schedule with id ${dto.scheduleId} not found`);
    }

    const session = Session.create({
      ...dto,
      organizationId: user.organizationId,
      courseId: schedule.courseId,
      storeId: schedule.storeId,
      startAt: new Date(dto.startAt),
      endAt: new Date(dto.endAt),
    });

    await this.sessionRepository.create(session);

    return new SessionResponseDto({
      id: session.id,
      scheduleId: session.scheduleId,
      courseId: session.courseId,
      storeId: session.storeId,
      organizationId: session.organizationId,
      startAt: session.startAt,
      endAt: session.endAt,
      isActive: session.isActive,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    });
  }
}
