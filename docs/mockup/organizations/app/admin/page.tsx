'use client'

import { useState, useEffect } from 'react'
import { 
  Settings, 
  Users, 
  Database, 
  Shield, 
  Activity,
  UserCheck,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import MasterPage from '@/components/layout/MasterPage'
import PermissionGuard from '@/components/PermissionGuard'

interface SystemStats {
  totalUsers: number
  activeUsers: number
  totalStaff: number
  activeStaff: number
  lastBackup: string
  systemStatus: 'healthy' | 'warning' | 'error'
}

export default function AdminPage() {
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalStaff: 0,
    activeStaff: 0,
    lastBackup: '',
    systemStatus: 'healthy'
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // モックデータを設定
      setStats({
        totalUsers: 25,
        activeUsers: 23,
        totalStaff: 6,
        activeStaff: 5,
        lastBackup: '2024-01-20 14:30:00',
        systemStatus: 'healthy'
      })
    }
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'healthy':
        return <Badge className="bg-green-100 text-green-800">正常</Badge>
      case 'warning':
        return <Badge className="bg-yellow-100 text-yellow-800">注意</Badge>
      case 'error':
        return <Badge className="bg-red-100 text-red-800">エラー</Badge>
      default:
        return <Badge variant="outline">不明</Badge>
    }
  }

  return (
    <PermissionGuard requiredPermission="admin">
      <MasterPage>
        <div>
          <div className="mb-8">
            <div className="flex items-center space-x-3">
              <Settings className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">システム管理</h1>
                <p className="text-gray-600">システムの設定と管理を行います</p>
              </div>
            </div>
          </div>

          {/* システム状況 */}
          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>システム状況</span>
                  {getStatusIcon(stats.systemStatus)}
                  {getStatusBadge(stats.systemStatus)}
                </CardTitle>
                <CardDescription>
                  システムの現在の状態と統計情報
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{stats.totalUsers}</div>
                    <div className="text-sm text-gray-600">総ユーザー数</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{stats.activeUsers}</div>
                    <div className="text-sm text-gray-600">アクティブユーザー</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">{stats.totalStaff}</div>
                    <div className="text-sm text-gray-600">総スタッフ数</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600">{stats.activeStaff}</div>
                    <div className="text-sm text-gray-600">アクティブスタッフ</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 管理機能 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* ユーザー管理 */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  <span>ユーザー管理</span>
                </CardTitle>
                <CardDescription>
                  システムユーザーの管理と権限設定
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-gray-600">
                    登録ユーザー: {stats.totalUsers}名
                  </div>
                  <Button className="w-full" variant="outline">
                    <UserCheck className="h-4 w-4 mr-2" />
                    ユーザー一覧
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* データベース管理 */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Database className="h-5 w-5 text-green-600" />
                  <span>データベース</span>
                </CardTitle>
                <CardDescription>
                  データベースのバックアップと復元
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-gray-600">
                    最終バックアップ: {stats.lastBackup}
                  </div>
                  <div className="flex space-x-2">
                    <Button className="flex-1" size="sm">
                      バックアップ
                    </Button>
                    <Button className="flex-1" size="sm" variant="outline">
                      復元
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* セキュリティ設定 */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-red-600" />
                  <span>セキュリティ</span>
                </CardTitle>
                <CardDescription>
                  セキュリティ設定とアクセスログ
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-gray-600">
                    セキュリティレベル: 高
                  </div>
                  <Button className="w-full" variant="outline">
                    セキュリティ設定
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* システム設定 */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5 text-purple-600" />
                  <span>システム設定</span>
                </CardTitle>
                <CardDescription>
                  システム全体の設定変更
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-gray-600">
                    設定項目: 基本設定、通知設定など
                  </div>
                  <Button className="w-full" variant="outline">
                    設定を開く
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* ログ管理 */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-orange-600" />
                  <span>ログ管理</span>
                </CardTitle>
                <CardDescription>
                  システムログとアクセスログの確認
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-gray-600">
                    ログファイル: 12件
                  </div>
                  <Button className="w-full" variant="outline">
                    ログを表示
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* メンテナンス */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5 text-gray-600" />
                  <span>メンテナンス</span>
                </CardTitle>
                <CardDescription>
                  システムメンテナンスと更新
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-gray-600">
                    最終メンテナンス: 2024-01-15
                  </div>
                  <Button className="w-full" variant="outline">
                    メンテナンス実行
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </MasterPage>
    </PermissionGuard>
  )
}
