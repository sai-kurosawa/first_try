'use client'

import { useState, useEffect } from 'react'
import { Save, User, Mail, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import MasterPage from '@/components/layout/MasterPage'

export default function AccountPage() {
  const [userInfo, setUserInfo] = useState({
    email: '',
    name: '',
    type: '',
    companyName: ''
  })

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [notifications, setNotifications] = useState({
    reservationNotification: true,
    cancelNotification: true,
    maintenanceNotification: false
  })

  useEffect(() => {
    // ユーザー情報を取得
    if (typeof window !== 'undefined') {
      const email = localStorage.getItem('userEmail') || ''
      const name = localStorage.getItem('userName') || ''
      const type = localStorage.getItem('userType') || ''
      const companyName = localStorage.getItem('companyName') || 'サンプル事業者'
      setUserInfo({ email, name, type, companyName })
    }
  }, [])

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordForm(prev => ({ ...prev, [field]: value }))
  }

  const handleNotificationChange = (field: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [field]: value }))
  }

  const handlePasswordSubmit = () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      alert('すべてのパスワード欄を入力してください')
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('新しいパスワードが一致しません')
      return
    }

    // 実際はAPIに送信
    alert('パスワードを変更しました（モック）')
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
  }

  const handleNotificationSubmit = () => {
    // 実際はAPIに送信
    alert('通知設定を保存しました（モック）')
  }

  return (
    <MasterPage>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">アカウント設定</h1>
          </div>
        </div>

        <div className="space-y-6">
          {/* アカウント情報 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                アカウント情報
              </CardTitle>
              <CardDescription>
                ログイン中のアカウント情報
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  事業者名
                </label>
                <div className="text-sm text-gray-900 px-3 py-2 bg-gray-50 rounded-md">
                  {userInfo.companyName}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  氏名
                </label>
                <div className="text-sm text-gray-900 px-3 py-2 bg-gray-50 rounded-md">
                  {userInfo.name || 'ユーザー名'}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  メールアドレス
                </label>
                <div className="text-sm text-gray-900 px-3 py-2 bg-gray-50 rounded-md flex items-center">
                  <Mail className="h-4 w-4 mr-2 text-gray-400" />
                  {userInfo.email}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  権限
                </label>
                <div className="text-sm text-gray-900 px-3 py-2 bg-gray-50 rounded-md">
                  {userInfo.type === 'admin' ? '管理者' : '一般スタッフ'}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* パスワード変更 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lock className="h-5 w-5 mr-2" />
                パスワード変更
              </CardTitle>
              <CardDescription>
                アカウントのパスワードを変更します
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  現在のパスワード <span className="text-red-500">*</span>
                </label>
                <Input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                  placeholder="現在のパスワードを入力"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  新しいパスワード <span className="text-red-500">*</span>
                </label>
                <Input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                  placeholder="新しいパスワードを入力"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  新しいパスワード（確認） <span className="text-red-500">*</span>
                </label>
                <Input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                  placeholder="新しいパスワードを再入力"
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handlePasswordSubmit}>
                  <Save className="h-4 w-4 mr-2" />
                  パスワードを変更
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 通知設定 */}
          <Card>
            <CardHeader>
              <CardTitle>通知設定</CardTitle>
              <CardDescription>
                メール通知の設定を管理します
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">予約通知</h3>
                  <p className="text-sm text-gray-500">新しい予約があった際にメール通知を送信</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.reservationNotification}
                  onChange={(e) => handleNotificationChange('reservationNotification', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">キャンセル通知</h3>
                  <p className="text-sm text-gray-500">予約キャンセルがあった際にメール通知を送信</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.cancelNotification}
                  onChange={(e) => handleNotificationChange('cancelNotification', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">メンテナンス通知</h3>
                  <p className="text-sm text-gray-500">システムメンテナンス情報をメールで通知</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.maintenanceNotification}
                  onChange={(e) => handleNotificationChange('maintenanceNotification', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handleNotificationSubmit}>
                  <Save className="h-4 w-4 mr-2" />
                  通知設定を保存
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MasterPage>
  )
}

