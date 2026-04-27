import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/useAuthStore';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { getLoginPath } from '@/lib/routes';

export function useAdminAuth() {
  const { user, logout: logoutStore } = useAuthStore();
  const { setSelectedStoreId } = useSelectedStoreStore();
  const queryClient = useQueryClient();
  const router = useRouter();
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  // 固定パス 'manage' を使用
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && !user) {
      router.push(getLoginPath(organizationCode));
    }
  }, [isMounted, user, router, organizationCode]);

  // ログアウト時にReact Queryのキャッシュと選択中の店舗もクリア
  const logout = () => {
    // すべてのクエリキャッシュをクリア
    queryClient.clear();
    // 選択中の店舗をクリア
    setSelectedStoreId(null);
    // 認証状態をクリア
    logoutStore();
  };

  return {
    isMounted,
    user,
    logout,
    organizationCode,
    params,
    router,
  };
}

// organizationCodeなどのパラメータを簡単に取得するためのフック
export function useAdminParams() {
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const id = params.id as string;

  return {
    organizationCode,
    id,
    params,
  };
}
