'use client';

import Link from 'next/link';
import { Menu, User, LogOut, Settings, Store, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Select } from '@/components/ui/select';
import { getAdminPath } from '@/lib/routes';

interface EmployeeHeaderProps {
  toggleSidebar: () => void;
  organizationCode: string;
  organizationName?: string;
  user: {
    email: string;
    employeeId: string;
  } | null;
  employeeName?: string | null;
  logout: () => void;
  userStores: Array<{ id: string; name: string; code: string }>;
  selectedStoreId: string | null;
  handleStoreChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export function EmployeeHeader({
  toggleSidebar,
  organizationCode,
  organizationName,
  user,
  employeeName,
  logout,
  userStores,
  selectedStoreId,
  handleStoreChange,
}: EmployeeHeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-40">
      <div className="px-2 sm:px-3 lg:px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Button variant="ghost" size="sm" onClick={toggleSidebar} className="mr-2 p-2">
              <Menu className="h-5 w-5" />
            </Button>
            <Link
              href={getAdminPath(organizationCode)}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <img src="/logo.png" alt="First Try" className="h-8 w-auto hidden sm:block" />
              <h1 className="text-xl font-semibold text-gray-900">First Try</h1>
            </Link>
          </div>

          {/* ユーザー情報 */}
          <div className="flex items-center gap-0 sm:gap-1">
            {/* 店舗表示 */}
            {userStores.length > 0 && (
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Store className="h-4 w-4 text-gray-500 flex-shrink-0 hidden sm:block" />
                {userStores.length === 1 ? (
                  <span className="text-sm font-medium text-gray-700 truncate max-w-[120px] sm:max-w-none">
                    {userStores[0].name}
                  </span>
                ) : (
                  <Select
                    value={selectedStoreId || userStores[0]?.id || ''}
                    onChange={handleStoreChange}
                    className="w-[120px] sm:w-[140px] md:w-[180px] h-9"
                  >
                    {userStores.map((store) => (
                      <option key={store.id} value={store.id}>
                        {store.name}
                      </option>
                    ))}
                  </Select>
                )}
              </div>
            )}
            {/* 画面確認ドロップダウン（コース一覧・スケジュール） */}
            {selectedStoreId &&
              userStores.length > 0 &&
              (() => {
                const selectedStore = userStores.find((store) => store.id === selectedStoreId);
                if (!selectedStore?.code) return null;
                const storeBaseUrl = `/${organizationCode}/${selectedStore.code}`;
                return (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center space-x-1 text-sm font-semibold border-2 border-orange-300 text-orange-500 bg-orange-50 hover:bg-orange-100 hover:text-orange-600 hover:border-orange-400 p-2 md:px-3 md:py-2"
                        title="画面確認"
                      >
                        <ExternalLink className="h-4 w-4 flex-shrink-0" />
                        <span className="hidden md:inline">画面確認</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem asChild>
                        <Link
                          href={`${storeBaseUrl}/courses`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center"
                        >
                          コース一覧
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          href={storeBaseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center"
                        >
                          スケジュール
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              })()}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2 p-0 md:px-3 md:py-2">
                  <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-xs text-gray-500">
                      {organizationName
                        ? `${organizationName} (${organizationCode})`
                        : organizationCode}
                    </p>
                    <p className="text-sm font-medium text-gray-900">
                      {employeeName || user?.email || 'ユーザー名'}
                    </p>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem className="flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  <div>
                    <p className="text-xs text-gray-500">
                      {organizationName
                        ? `${organizationName} (${organizationCode})`
                        : organizationCode}
                    </p>
                    <p className="font-medium">{employeeName || user?.email || 'ユーザー名'}</p>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${organizationCode}/manage/account`} className="flex items-center">
                    <Settings className="h-4 w-4 mr-2" />
                    アカウント設定
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600 cursor-pointer" onClick={logout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  ログアウト
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
