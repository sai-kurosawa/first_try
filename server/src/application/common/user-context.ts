/**
 * ユーザーコンテキスト
 * 認証済みユーザーの情報をカプセル化
 */
export interface UserContext {
  employeeId: string;
  email: string;
  organizationId: string;
  storeIds: string[];
  isOwner: boolean;
}
