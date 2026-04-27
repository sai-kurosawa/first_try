import {
  Injectable,
  CanActivate,
  ExecutionContext,
  NotFoundException,
  ForbiddenException,
  Inject,
  Logger,
} from '@nestjs/common';
import { STORE_REPOSITORY, StoreRepository } from '@domain/store/store.repository';
import { Store } from '@domain/store/store.entity';
import { RequestWithOrganization } from './organization.guard';

export interface RequestWithStore extends RequestWithOrganization {
  store: Store;
}

/**
 * 店舗コードの検証と店舗情報の取得を行う共通ガード
 *
 * 使用方法:
 * @UseGuards(JwtAuthGuard, OrganizationGuard, StoreGuard)
 *
 * コントローラー内でのアクセス:
 * @Req() req: RequestWithStore
 * req.store.id // 店舗ID
 */
@Injectable()
export class StoreGuard implements CanActivate {
  private readonly logger = new Logger(StoreGuard.name);

  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithStore>();
    const storeCode = request.params.storeCode;
    const organization = request.organization;
    const path = request.url;

    this.logger.debug(
      `StoreGuard - checking storeCode: ${storeCode}, organizationId: ${organization?.id}, path: ${path}`,
    );

    if (!storeCode) {
      this.logger.warn(`StoreGuard - Store code is required, path: ${path}`);
      throw new NotFoundException('Store code is required');
    }

    if (!organization) {
      this.logger.warn(`StoreGuard - Organization must be set before StoreGuard, path: ${path}`);
      throw new NotFoundException('Organization must be set before StoreGuard');
    }

    const store = await this.storeRepository.findByCode(storeCode, organization.id);

    if (!store) {
      this.logger.warn(
        `StoreGuard - Store not found: ${storeCode}, organizationId: ${organization.id}, path: ${path}`,
      );
      throw new NotFoundException('Store not found');
    }

    if (!store.isActive) {
      this.logger.warn(
        `StoreGuard - Store inactive: ${storeCode}, storeId: ${store.id}, path: ${path}`,
      );
      throw new ForbiddenException('Store is inactive');
    }

    // isOwnerの場合は店舗チェックをスキップ
    const isOwner = request.user?.isOwner;
    if (!isOwner) {
      // JWTから取得したstoreIdsがある場合は検証
      const userStoreIds = request.user?.storeIds;
      if (userStoreIds && userStoreIds.length > 0 && !userStoreIds.includes(store.id)) {
        this.logger.warn(
          `StoreGuard - Access denied - storeId: ${store.id}, userStoreIds: ${JSON.stringify(userStoreIds)}, path: ${path}`,
        );
        throw new ForbiddenException('You do not have access to this store');
      }
    }

    this.logger.debug(
      `StoreGuard - Access granted - storeCode: ${storeCode}, storeId: ${store.id}`,
    );

    // リクエストに店舗情報を追加
    request.store = store;

    return true;
  }
}
