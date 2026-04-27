import { ForbiddenException } from '@nestjs/common';
import { UserContext } from './user-context';

export const STORE_ACCESS_SERVICE = Symbol('STORE_ACCESS_SERVICE');

/**
 * Store Accessサービスインターフェース
 * ユーザーの店舗アクセス権限を管理する
 */
export interface StoreAccessService {
  /**
   * ユーザーがアクセス可能な店舗IDのリストを取得
   * isOwnerの場合は全店舗のIDを返し、そうでない場合はユーザーのstoreIdsを返す
   */
  getEffectiveStoreIds(user: UserContext): Promise<string[]>;

  /**
   * ユーザーが指定された店舗にアクセス可能かどうかを検証
   * アクセス不可の場合はForbiddenExceptionをスロー
   */
  validateStoreAccess(user: UserContext, storeId: string): Promise<void>;
}

/**
 * Store Accessチェックを行うユーティリティ関数
 */
export function assertStoreAccess(storeIds: string[], targetStoreId: string): void {
  if (storeIds.length === 0 || !storeIds.includes(targetStoreId)) {
    throw new ForbiddenException('Store not accessible');
  }
}

/**
 * 複数の店舗IDに対するアクセスチェック
 * 指定されたstoreIdがアクセス可能なstoreIdsに含まれているか確認
 * storeIdが指定されていない場合はtrue
 */
export function canAccessStore(storeIds: string[], targetStoreId?: string): boolean {
  if (!targetStoreId) {
    return true;
  }
  return storeIds.length > 0 && storeIds.includes(targetStoreId);
}
