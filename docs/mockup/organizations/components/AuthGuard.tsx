'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Loader2 } from 'lucide-react'

interface AuthGuardProps {
  children: React.ReactNode
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isLoading, setIsLoading] = useState(true)

  const checkAuth = useCallback(() => {
    // ログイン関連画面は認証チェックをスキップ
    if (pathname === '/login' || pathname === '/login/forgot-password' || pathname === '/login/reset-password') {
      setIsLoading(false)
      return
    }

    // クライアントサイドでのみ実行
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('isLoggedIn')
      
      if (!isLoggedIn) {
        router.push('/login')
        setIsLoading(false) // ログイン画面にリダイレクト後は読み込み終了
      } else {
        setIsLoading(false)
      }
    }
  }, [pathname, router])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  // ログイン関連画面の場合は認証チェックをスキップ
  if (pathname === '/login' || pathname === '/login/forgot-password' || pathname === '/login/reset-password') {
    return <>{children}</>
  }

  // ローディング中
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">読み込み中...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
