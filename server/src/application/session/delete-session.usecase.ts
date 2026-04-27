import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class DeleteSessionUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, user: UserContext): Promise<void> {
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

    await this.sessionRepository.delete(id);
  }
}
