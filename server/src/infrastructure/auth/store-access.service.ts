import { Injectable, Inject } from '@nestjs/common';
import { StoreRepository, STORE_REPOSITORY } from '@domain/store/store.repository';
import {
  StoreAccessService as IStoreAccessService,
  assertStoreAccess,
} from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

@Injectable()
export class StoreAccessServiceImpl implements IStoreAccessService {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  /**
   * ユーザーの権限に応じた有効な店舗IDのリストを取得
   * isOwnerの場合は全店舗のIDを返し、そうでない場合はユーザーのstoreIdsを返す
   */
  async getEffectiveStoreIds(user: UserContext): Promise<string[]> {
    if (user.isOwner) {
      const [stores] = await this.storeRepository.findAllByOrganizationId(user.organizationId);
      return stores.map((store) => store.id);
    }
    return user.storeIds;
  }

  /**
   * ユーザーが指定された店舗にアクセス可能かどうかを検証
   * アクセス不可の場合はForbiddenExceptionをスロー
   */
  async validateStoreAccess(user: UserContext, storeId: string): Promise<void> {
    const storeIds = await this.getEffectiveStoreIds(user);
    assertStoreAccess(storeIds, storeId);
  }
}
