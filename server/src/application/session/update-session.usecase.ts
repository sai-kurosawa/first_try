import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import { UpdateSessionDto, SessionResponseDto } from './dto/session.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class UpdateSessionUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, dto: UpdateSessionDto, user: UserContext): Promise<SessionResponseDto> {
    const session = await this.sessionRepository.findById(id);

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.organizationId !== user.organizationId) {
      throw new ForbiddenException('You do not have access to this session');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外の予約枠にはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(session.storeId)) {
      throw new NotFoundException('Session not found');
    }

    const updateProps: Parameters<typeof session.update>[0] = { ...dto };
    if (dto.startAt && dto.startAt.toString().trim() !== '') {
      updateProps.startAt = new Date(dto.startAt);
    }
    if (dto.endAt && dto.endAt.toString().trim() !== '') {
      updateProps.endAt = new Date(dto.endAt);
    }
    const updatedSession = session.update(updateProps);

    await this.sessionRepository.update(updatedSession);

    return new SessionResponseDto({
      id: updatedSession.id,
      scheduleId: updatedSession.scheduleId,
      courseId: updatedSession.courseId,
      storeId: updatedSession.storeId,
      organizationId: updatedSession.organizationId,
      startAt: updatedSession.startAt,
      endAt: updatedSession.endAt,
      isActive: updatedSession.isActive,
      createdAt: updatedSession.createdAt,
      updatedAt: updatedSession.updatedAt,
    });
  }
}
