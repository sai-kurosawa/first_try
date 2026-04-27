'use client';

import { useState, useEffect, useMemo } from 'react';
import Sidebar from './Sidebar';
import { EmployeeHeader } from './EmployeeHeader';
import { EmployeeFooter } from './EmployeeFooter';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useEmployeeControllerFindOne } from '@/api/generated/employees/employees';
import { useStoreControllerFindAll } from '@/api/generated/stores/stores';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { useGeneralOrganizationControllerGetOrganization } from '@/api/generated/general/general';

interface EmployeeLayoutProps {
  children: React.ReactNode;
}

export default function EmployeeLayout({ children }: EmployeeLayoutProps) {
  const { isMounted, user, logout, organizationCode } = useAdminAuth();
  const { selectedStoreId, setSelectedStoreId } = useSelectedStoreStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // ログインユーザーのEmployee情報を取得
  const { data: employeeData } = useEmployeeControllerFindOne(
    organizationCode,
    user?.employeeId || '',
    {
      query: {
        enabled: !!user?.employeeId && isMounted,
      },
    },
  );

  // 組織情報を取得
  const { data: organizationData } = useGeneralOrganizationControllerGetOrganization(
    organizationCode,
    { query: { enabled: isMounted } },
  );

  // 全店舗情報を取得
  const { data: storesResponse } = useStoreControllerFindAll(organizationCode, {
    limit: 1000,
  });

  // isOwnerの場合は全店舗、そうでない場合はユーザーの所属店舗のみをフィルタリング
  const userStores = useMemo(() => {
    if (!storesResponse?.items) return [];
    if (employeeData?.isOwner) {
      // isOwnerの場合は全店舗を返す
      return storesResponse.items;
    }
    if (!employeeData?.storeIds) return [];
    return storesResponse.items.filter((store) => employeeData.storeIds.includes(store.id));
  }, [storesResponse?.items, employeeData?.storeIds, employeeData?.isOwner]);

  // 初期選択店舗を設定（初回のみ）
  useEffect(() => {
    if (userStores.length > 0 && !selectedStoreId) {
      // isOwnerの場合は全店舗の最初の店舗、そうでない場合は所属店舗の最初の店舗を選択
      if (employeeData?.isOwner) {
        setSelectedStoreId(userStores[0].id);
      } else if (employeeData?.storeIds && employeeData.storeIds.length > 0) {
        setSelectedStoreId(employeeData.storeIds[0]);
      }
    }
  }, [
    userStores,
    selectedStoreId,
    employeeData?.storeIds,
    employeeData?.isOwner,
    setSelectedStoreId,
  ]);

  // 選択中の店舗がユーザーの所属店舗に含まれていない場合、リセット
  useEffect(() => {
    if (selectedStoreId && userStores.length > 0) {
      // isOwnerの場合は全店舗を考慮、そうでない場合は所属店舗のみを考慮
      const validStoreIds = employeeData?.isOwner
        ? userStores.map((store) => store.id)
        : employeeData?.storeIds || [];

      if (!validStoreIds.includes(selectedStoreId)) {
        // 有効な店舗IDに含まれていない場合は最初の店舗を選択
        setSelectedStoreId(userStores[0].id);
      }
    }
  }, [
    selectedStoreId,
    userStores,
    employeeData?.storeIds,
    employeeData?.isOwner,
    setSelectedStoreId,
  ]);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
      // PC版でもデフォルトでサイドバーを閉じた状態にする
      setSidebarOpen(false);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  if (!isMounted || !user) {
    return null;
  }

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleStoreChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const storeId = e.target.value;
    if (storeId) {
      setSelectedStoreId(storeId);
    } else if (userStores.length > 0) {
      // 空文字列の場合は最初の店舗を選択
      setSelectedStoreId(userStores[0].id);
    }
  };

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        isMobile={isMobile}
        isOwner={employeeData?.isOwner ?? false}
      />

      <div
        className={`transition-all duration-300 flex flex-col flex-1 ${isMobile ? '' : sidebarOpen ? 'ml-64' : ''}`}
      >
        {/* トップヘッダー */}
        <EmployeeHeader
          toggleSidebar={toggleSidebar}
          organizationCode={organizationCode}
          organizationName={organizationData?.name}
          user={user}
          employeeName={employeeData?.name}
          logout={logout}
          userStores={userStores}
          selectedStoreId={selectedStoreId}
          handleStoreChange={handleStoreChange}
        />

        {/* メインコンテンツ */}
        <main className="pt-16 flex-1">
          <div className="py-6 px-4 sm:px-6 lg:px-8 w-full max-w-6xl mx-auto">{children}</div>
        </main>

        {/* フッター */}
        <EmployeeFooter />
      </div>
    </div>
  );
}
