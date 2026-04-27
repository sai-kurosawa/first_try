import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
  SessionRepository,
  SESSION_REPOSITORY,
  SessionFilter,
} from '../../domain/session/session.repository';
import { Session } from '../../domain/session/session.entity';
import { SessionResponseDto } from './dto/session.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetSessionsUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    user: UserContext,
    params?: {
      skip?: number;
      take?: number;
      filter?: SessionFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<{ items: SessionResponseDto[]; total: number }> {
    // ユーザーがアクセス可能な店舗IDを取得
    const effectiveStoreIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // storeIdの検証: ユーザーがアクセス可能なstoreIdか確認
    const filterStoreId = params?.filter?.storeId;
    if (
      filterStoreId &&
      (effectiveStoreIds.length === 0 || !effectiveStoreIds.includes(filterStoreId))
    ) {
      throw new ForbiddenException('Store not accessible');
    }

    const [sessions, total] = await this.sessionRepository.findAllByOrganizationId(
      user.organizationId,
      {
        ...params,
      },
    );

    // リポジトリから取得した予約枠には既にコース名が含まれている
    return {
      items: sessions.map((session) => {
        const sessionWithCourseName = session as Session & { courseName?: string };
        return new SessionResponseDto({
          id: session.id,
          scheduleId: session.scheduleId,
          courseId: session.courseId,
          courseName: sessionWithCourseName.courseName,
          storeId: session.storeId,
          organizationId: session.organizationId,
          startAt: session.startAt,
          endAt: session.endAt,
          isActive: session.isActive,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt,
        });
      }),
      total,
    };
  }
}
