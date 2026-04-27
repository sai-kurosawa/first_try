'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Menu, User, LogOut, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import Sidebar from './Sidebar'

interface MasterPageProps {
  children: React.ReactNode
}

export default function MasterPage({ children }: MasterPageProps) {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [userInfo, setUserInfo] = useState({
    email: '',
    name: '',
    type: '',
    companyName: ''
  })

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768)
      // PC版でもデフォルトでサイドバーを閉じた状態にする
      setSidebarOpen(false)
    }

    // ユーザー情報を取得
    if (typeof window !== 'undefined') {
      const email = localStorage.getItem('userEmail') || ''
      const name = localStorage.getItem('userName') || ''
      const type = localStorage.getItem('userType') || ''
      const companyName = localStorage.getItem('companyName') || 'サンプル事業者'
      setUserInfo({ email, name, type, companyName })
    }

    checkIsMobile()
    window.addEventListener('resize', checkIsMobile)
    return () => window.removeEventListener('resize', checkIsMobile)
  }, [])

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const handleLogout = () => {
    // ローカルストレージからログイン情報を削除
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userName')
    localStorage.removeItem('userType')
    localStorage.removeItem('companyName')
    // ログイン画面にリダイレクト
    router.push('/login')
  }

  return (
    <div className="bg-white">
      <Sidebar 
        isOpen={sidebarOpen} 
        onToggle={toggleSidebar} 
        isMobile={isMobile}
        userType={userInfo.type}
      />
      
      <div className={`transition-all duration-300 ${
        isMobile ? '' : sidebarOpen ? 'ml-64' : ''
      }`}>
        {/* トップヘッダー */}
        <header className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-40">
          <div className="px-2 sm:px-3 lg:px-4">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleSidebar}
                  className="mr-2 p-2"
                >
                  <Menu className="h-5 w-5" />
                </Button>
                <h1 className="text-xl font-semibold text-gray-900">
                  trial-master
                </h1>
              </div>
              
              {/* ユーザー情報 */}
              <div className="flex items-center space-x-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center space-x-2">
                      <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-white" />
                      </div>
                          <div className="hidden md:block text-left">
                            <p className="text-xs text-gray-500">{userInfo.companyName}</p>
                            <p className="text-sm font-medium text-gray-900">{userInfo.name || 'ユーザー名'}</p>
                          </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem className="flex items-center">
                      <User className="h-4 w-4 mr-2" />
                      <div>
                        <p className="text-xs text-gray-500">{userInfo.companyName}</p>
                        <p className="font-medium">{userInfo.name || 'ユーザー名'}</p>
                        <p className="text-sm text-gray-500">{userInfo.email}</p>
                        {userInfo.type === 'admin' && (
                          <p className="text-xs text-blue-600 font-medium">管理者</p>
                        )}
                      </div>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <a href="/account" className="flex items-center">
                        <Settings className="h-4 w-4 mr-2" />
                        アカウント設定
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-red-600 cursor-pointer"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      ログアウト
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </header>

        {/* メインコンテンツ */}
        <main className="pt-16">
          <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

