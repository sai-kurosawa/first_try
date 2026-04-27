'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import {
  Building2,
  Users,
  Store,
  BarChart3,
  Minus,
  BookOpen,
  Calendar,
  ClipboardList,
  Mail,
  CalendarDays,
  Settings,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { getAdminPath } from '@/lib/routes';

export interface MenuItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  ownerOnly?: boolean;
  /** オーナー以外のときのみ表示（所属店舗の情報のみ編集可能） */
  nonOwnerOnly?: boolean;
  adminOnly?: boolean;
}

export interface MenuGroup {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: MenuItem[];
}

export type MenuEntry = MenuItem | MenuGroup;

function isMenuGroup(entry: MenuEntry): entry is MenuGroup {
  return 'items' in entry;
}

export function getMenuEntries(organizationCode: string): MenuEntry[] {
  return [
    {
      href: `${getAdminPath(organizationCode)}/`,
      label: 'ダッシュボード',
      icon: BarChart3,
    },
    {
      href: `${getAdminPath(organizationCode)}/reservations`,
      label: '予約一覧',
      icon: ClipboardList,
    },
    {
      href: `${getAdminPath(organizationCode)}/reservation-calendar`,
      label: '予約カレンダー',
      icon: Calendar,
    },
    {
      label: 'メニュー設定',
      icon: BookOpen,
      items: [
        {
          href: `${getAdminPath(organizationCode)}/courses`,
          label: 'メニュー一覧編集',
          icon: BookOpen,
        },
        {
          href: `${getAdminPath(organizationCode)}/schedules`,
          label: 'メニュースケジュール一覧編集',
          icon: Calendar,
        },
        {
          href: `${getAdminPath(organizationCode)}/sessions`,
          label: 'クラス枠一覧編集',
          icon: ClipboardList,
        },
      ],
    },
    {
      label: '基本設定',
      icon: Settings,
      items: [
        {
          href: `${getAdminPath(organizationCode)}/email-templates`,
          label: 'メールテンプレート一覧編集',
          icon: Mail,
        },
        {
          href: `${getAdminPath(organizationCode)}/holidays`,
          label: '祝日一覧編集',
          icon: CalendarDays,
        },
        {
          href: `${getAdminPath(organizationCode)}/employees`,
          label: 'スタッフ一覧編集',
          icon: Users,
          ownerOnly: true,
        },
        {
          href: `${getAdminPath(organizationCode)}/stores`,
          label: '店舗一覧編集',
          icon: Store,
          ownerOnly: true,
        },
        {
          href: `${getAdminPath(organizationCode)}/store-info/edit`,
          label: '店舗編集',
          icon: Store,
          nonOwnerOnly: true,
        },
      ],
    },
  ];
}

/** @deprecated Use getMenuEntries instead */
export function getMenuItems(organizationCode: string): MenuItem[] {
  const entries = getMenuEntries(organizationCode);
  const items: MenuItem[] = [];
  for (const entry of entries) {
    if (isMenuGroup(entry)) {
      items.push(...entry.items);
    } else {
      items.push(entry);
    }
  }
  return items;
}

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  isMobile: boolean;
  userType?: string;
  isOwner?: boolean;
}

export default function Sidebar({ isOpen, onToggle, isMobile, isOwner = false }: SidebarProps) {
  const pathname = usePathname();
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const menuEntries = getMenuEntries(organizationCode);

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const renderMenuItem = (item: MenuItem) => {
    const Icon = item.icon;
    const isActive = pathname === item.href;

    // オーナー専用メニューの場合はオーナーのみ表示
    if (item.ownerOnly && !isOwner) {
      return null;
    }
    // オーナー以外専用メニュー（店舗情報編集）は非オーナーのみ表示
    if (item.nonOwnerOnly && isOwner) {
      return null;
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
          isActive
            ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        }`}
      >
        <Icon className="h-5 w-5 mr-3" />
        {item.label}
      </Link>
    );
  };

  const renderMenuGroup = (group: MenuGroup) => {
    const Icon = group.icon;
    const isExpanded = expandedGroups[group.label] ?? false;
    const visibleItems = group.items.filter((item) => {
      if (item.ownerOnly && !isOwner) return false;
      if (item.nonOwnerOnly && isOwner) return false;
      return true;
    });

    // 表示可能な項目がない場合はグループ自体を非表示
    if (visibleItems.length === 0) {
      return null;
    }

    // グループ内のいずれかの項目がアクティブかチェック
    const hasActiveItem = visibleItems.some((item) => pathname === item.href);

    return (
      <div key={group.label}>
        <button
          onClick={() => toggleGroup(group.label)}
          className={`flex items-center justify-between w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
            hasActiveItem
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center">
            <Icon className="h-5 w-5 mr-3" />
            {group.label}
          </div>
          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        {isExpanded && (
          <div className="ml-4 mt-1 space-y-1">
            {visibleItems.map((item) => renderMenuItem(item))}
          </div>
        )}
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* ヘッダー */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center">
          <Building2 className="h-8 w-8 text-blue-600" />
          <span className="ml-2 text-lg font-semibold text-gray-900"></span>
        </div>
        {isMobile && (
          <Button variant="ghost" size="sm" onClick={onToggle} className="p-2">
            <Minus className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* メニュー */}
      <nav className="flex-1 px-4 py-4 space-y-2">
        {menuEntries.map((entry) => {
          if (isMenuGroup(entry)) {
            return renderMenuGroup(entry);
          }
          return renderMenuItem(entry);
        })}
      </nav>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {/* モバイルオーバーレイ */}
        {isOpen && <div className="fixed inset-0 z-40 bg-black bg-opacity-50" onClick={onToggle} />}
        {/* モバイルサイドバー */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent}
        </div>
      </>
    );
  }

  return (
    <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'w-64' : 'w-0'}`}>
      <div
        className={`fixed inset-y-0 left-0 z-30 transition-all duration-300 ${
          isOpen ? 'w-64' : 'w-0 overflow-hidden'
        }`}
      >
        {sidebarContent}
      </div>
    </div>
  );
}
