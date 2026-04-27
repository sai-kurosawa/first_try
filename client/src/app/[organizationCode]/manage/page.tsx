'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ClipboardList } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { getLoginPath, getAdminPath } from '@/lib/routes';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { getMenuItems, MenuItem } from '@/components/layout/Sidebar';
import { useEmployeeControllerFindOne } from '@/api/generated/employees/employees';

export default function SettingsHome() {
  const { user } = useAuthStore();
  const router = useRouter();
  const params = useParams();
  const orgCode = params.organizationCode as string;
  // マウント完了フラグ（Hydration対策）
  const [isMountedLocal, setIsMountedLocal] = useState(false);

  // ログインユーザーのEmployee情報を取得
  const { data: employeeData } = useEmployeeControllerFindOne(orgCode, user?.employeeId || '', {
    query: {
      enabled: !!user?.employeeId && isMountedLocal,
    },
  });

  useEffect(() => {
    setIsMountedLocal(true);
  }, []);

  useEffect(() => {
    if (isMountedLocal && !user) {
      router.push(getLoginPath(orgCode));
    }
  }, [isMountedLocal, user, router, orgCode]);

  const isOwner = employeeData?.isOwner ?? false;
  const allMenuItems = getMenuItems(orgCode);

  // メニュー項目を「予約管理」と「その他（メンテナンス）」に分ける
  const { reservationItem, maintenanceItems } = useMemo(() => {
    const adminPath = getAdminPath(orgCode);
    const filtered = allMenuItems.filter((item) => {
      if (item.ownerOnly && !isOwner) {
        return false;
      }
      if (item.nonOwnerOnly && isOwner) {
        return false;
      }
      // ダッシュボード自体は除外
      if (item.href === `${adminPath}/` || item.href === adminPath) {
        return false;
      }
      return true;
    });

    // 予約管理を分離
    const reservation = filtered.find((item) => item.label === '予約一覧');
    const maintenance = filtered.filter(
      (item) => item.label !== '予約一覧' && item.label !== 'メニュースケジュール一覧編集',
    );

    // メニュー一覧編集を先頭に
    const menuEditIndex = maintenance.findIndex((item) => item.label === 'メニュー一覧編集');
    const sortedMaintenance =
      menuEditIndex > 0
        ? [maintenance[menuEditIndex], ...maintenance.filter((_, i) => i !== menuEditIndex)]
        : maintenance;

    return {
      reservationItem: reservation || null,
      maintenanceItems: sortedMaintenance,
    };
  }, [allMenuItems, isOwner, orgCode]);

  // マウント前またはユーザーがいない場合は何も表示しない（またはリダイレクト待ち）
  if (!isMountedLocal || !user) {
    return null;
  }

  // メニューアイテムを表示するコンポーネント
  const MenuButton = ({ item }: { item: MenuItem }) => {
    const Icon = item.icon;
    return (
      <Link
        href={item.href}
        className="group relative bg-white rounded-lg border-2 border-gray-200 p-6 hover:border-blue-500 hover:shadow-lg transition-all duration-200"
      >
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="p-4 bg-blue-50 rounded-full group-hover:bg-blue-100 transition-colors">
            <Icon className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
            {item.label}
          </h3>
        </div>
      </Link>
    );
  };

  return (
    <EmployeeLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ダッシュボード</h1>
          <p className="text-gray-600">各機能にアクセスできます</p>
        </div>

        {/* 予約管理セクション */}
        {reservationItem && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <MenuButton item={reservationItem} />
              {/* 今日の予約 */}
              <Link
                href={`/${orgCode}/manage/reservations?date=today`}
                className="group relative bg-white rounded-lg border-2 border-gray-200 p-6 hover:border-blue-500 hover:shadow-lg transition-all duration-200"
              >
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="p-4 bg-gray-50 rounded-full group-hover:bg-blue-50 transition-colors">
                    <ClipboardList className="h-8 w-8 text-gray-500 group-hover:text-blue-600 transition-colors" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    今日の予約
                  </h3>
                </div>
              </Link>
              {/* 明日の予約 */}
              <Link
                href={`/${orgCode}/manage/reservations?date=tomorrow`}
                className="group relative bg-white rounded-lg border-2 border-gray-200 p-6 hover:border-blue-500 hover:shadow-lg transition-all duration-200"
              >
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="p-4 bg-gray-50 rounded-full group-hover:bg-blue-50 transition-colors">
                    <ClipboardList className="h-8 w-8 text-gray-500 group-hover:text-blue-600 transition-colors" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    明日の予約
                  </h3>
                </div>
              </Link>
            </div>
          </div>
        )}

        {/* メンテナンスセクション */}
        {maintenanceItems.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">メンテナンス</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {maintenanceItems.map((item) => (
                <MenuButton key={item.href} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </EmployeeLayout>
  );
}
