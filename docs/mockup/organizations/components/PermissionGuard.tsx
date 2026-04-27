'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface PermissionGuardProps {
  children: React.ReactNode
  requiredPermission: 'admin' | 'user'
}

export default function PermissionGuard({ children, requiredPermission }: PermissionGuardProps) {
  const router = useRouter()
  const [userType, setUserType] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUserType = localStorage.getItem('userType')
      setUserType(storedUserType)
      setIsLoading(false)
    }
  }, [])

  // ローディング中
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">権限を確認中...</p>
        </div>
      </div>
    )
  }

  // 権限チェック
  if (requiredPermission === 'admin' && userType !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              アクセス権限がありません
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              このページにアクセスするには管理者権限が必要です。
            </p>
          </div>

          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center space-x-2">
                <Shield className="h-5 w-5 text-red-500" />
                <span>管理者権限が必要</span>
              </CardTitle>
              <CardDescription>
                現在のアカウントではこの機能にアクセスできません。
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-800">
                  <strong>必要な権限:</strong> 管理者権限<br />
                  <strong>現在の権限:</strong> {userType === 'user' ? '一般ユーザー' : '不明'}
                </p>
              </div>
              
              <div className="flex space-x-3">
                <Button 
                  onClick={() => router.back()}
                  variant="outline"
                  className="flex-1"
                >
                  前のページに戻る
                </Button>
                <Button 
                  onClick={() => router.push('/')}
                  className="flex-1"
                >
                  ダッシュボードへ
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // 一般ユーザーが管理者専用ページにアクセスしようとした場合
  if (requiredPermission === 'user' && userType === 'admin') {
    // 管理者は一般ユーザー向けページにもアクセス可能
    return <>{children}</>
  }

  return <>{children}</>
}
