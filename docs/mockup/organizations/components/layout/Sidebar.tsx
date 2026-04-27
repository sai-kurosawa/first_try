'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Building2, 
  Users, 
  Store, 
  BarChart3, 
  Settings,
  Minus,
  User,
  X,
  Shield,
  BookOpen,
  Calendar,
  ClipboardList,
  Link as LinkIcon,
  TrendingUp,
  Mail,
  FileText
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
  isMobile: boolean
  userType?: string
}

const menuItems = [
  { href: '/', label: 'ダッシュボード', icon: BarChart3 },
  { href: '/reservations', label: '予約管理', icon: ClipboardList },
  { href: '/utm-links', label: 'SNSリンク管理', icon: LinkIcon },
  { href: '/analytics', label: 'アクセス解析', icon: TrendingUp },
  { href: '/courses', label: 'コース管理', icon: BookOpen },
  { href: '/reservation-slots', label: '予約枠管理', icon: Calendar },
  { href: '/staff', label: 'スタッフ管理', icon: Users },
  { href: '/stores', label: '店舗管理', icon: Store },
  { href: '/email-templates', label: 'メールテンプレート', icon: Mail },
  { href: '/surveys', label: 'アンケート管理', icon: FileText },
  { href: '/permissions', label: '権限管理', icon: Shield, adminOnly: true },
  { href: '/settings', label: '事業者設定', icon: Settings },
]

export default function Sidebar({ isOpen, onToggle, isMobile, userType }: SidebarProps) {
  const pathname = usePathname()

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* ヘッダー */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center">
          <Building2 className="h-8 w-8 text-blue-600" />
          <span className="ml-2 text-lg font-semibold text-gray-900">
            事業者管理
          </span>
        </div>
        {isMobile && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="p-2"
          >
            <Minus className="h-5 w-5" />
          </Button>
        )}
      </div>

          {/* メニュー */}
          <nav className="flex-1 px-4 py-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              
              // 管理者専用メニューの場合は管理者のみ表示
              if (item.adminOnly && userType !== 'admin') {
                return null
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
              )
            })}
          </nav>
    </div>
  )

  if (isMobile) {
    return (
      <>
        {/* モバイルオーバーレイ */}
        {isOpen && (
          <div 
            className="fixed inset-0 z-40 bg-black bg-opacity-50"
            onClick={onToggle}
          />
        )}
        {/* モバイルサイドバー */}
        <div className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          {sidebarContent}
        </div>
      </>
    )
  }

  return (
    <div className={`transition-all duration-300 ease-in-out ${
      isOpen ? 'w-64' : 'w-0'
    }`}>
      <div className={`fixed inset-y-0 left-0 z-30 transition-all duration-300 ${
        isOpen ? 'w-64' : 'w-0 overflow-hidden'
      }`}>
        {sidebarContent}
      </div>
    </div>
  )
}
