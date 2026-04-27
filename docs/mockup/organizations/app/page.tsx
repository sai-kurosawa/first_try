'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Building2, Users, Store, BarChart3, Settings, Shield, BookOpen, Calendar, Link as LinkIcon, TrendingUp, Mail, FileText } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import MasterPage from '@/components/layout/MasterPage'
import { getStaffData } from '@/lib/staff-utils'

export default function Home() {
  const [staffCount, setStaffCount] = useState(0)

  useEffect(() => {
    // クライアントサイドでのみ実行
    if (typeof window !== 'undefined') {
      const staffData = getStaffData()
      setStaffCount(staffData.length)
    }
  }, [])

  return (
    <MasterPage>
      <PageContent>
        <PageHeader title="ダッシュボード" />

        {/* 機能カード */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Users className="h-8 w-8 text-blue-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  スタッフ管理
                </CardTitle>
                <CardDescription>
                  スタッフの登録・編集
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Store className="h-8 w-8 text-green-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  店舗管理
                </CardTitle>
                <CardDescription>
                  店舗情報の登録・編集
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          <Card className="group hover:shadow-md transition-shadow duration-200">
            <Link href="/reservations">
              <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                <BarChart3 className="h-8 w-8 text-purple-600 mr-4" />
                <div className="space-y-1">
                  <CardTitle className="text-lg group-hover:text-purple-600">
                    予約管理
                  </CardTitle>
                  <CardDescription>
                    予約の確認・管理
                  </CardDescription>
                </div>
              </CardHeader>
            </Link>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Shield className="h-8 w-8 text-orange-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  権限管理
                </CardTitle>
                <CardDescription>
                  役職別権限の設定・管理
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <BookOpen className="h-8 w-8 text-indigo-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  コース管理
                </CardTitle>
                <CardDescription>
                  コースの登録・編集
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Calendar className="h-8 w-8 text-teal-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  予約枠管理
                </CardTitle>
                <CardDescription>
                  レッスン予約枠の設定
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <LinkIcon className="h-8 w-8 text-cyan-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  SNSリンク管理
                </CardTitle>
                <CardDescription>
                  UTMパラメータ付きリンクの発行
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <TrendingUp className="h-8 w-8 text-rose-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  アクセス解析
                </CardTitle>
                <CardDescription>
                  流入元から予約完了までの分析
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Mail className="h-8 w-8 text-sky-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  メールテンプレート
                </CardTitle>
                <CardDescription>
                  顧客向けメールの作成・管理
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <FileText className="h-8 w-8 text-amber-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  アンケート管理
                </CardTitle>
                <CardDescription>
                  満足度調査・フィードバック収集
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Settings className="h-8 w-8 text-gray-600 mr-4" />
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  設定
                </CardTitle>
                <CardDescription>
                  事業者情報の設定
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* 統計情報 */}
        <div className="mt-8">
          <p className="text-lg font-medium text-gray-900 mb-4">統計情報</p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <div>
                      <p className="text-sm font-medium text-gray-500 truncate">
                        総スタッフ数
                      </p>
                      <p className="text-lg font-medium text-gray-900">{staffCount}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Store className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <div>
                      <p className="text-sm font-medium text-gray-500 truncate">
                        店舗数
                      </p>
                      <p className="text-lg font-medium text-gray-900">3</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <BarChart3 className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <div>
                      <p className="text-sm font-medium text-gray-500 truncate">
                        今月の予約数
                      </p>
                      <p className="text-lg font-medium text-gray-900">156</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <BarChart3 className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <div>
                      <p className="text-sm font-medium text-gray-500 truncate">
                        今月の売上
                      </p>
                      <p className="text-lg font-medium text-gray-900">¥2,340,000</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageContent>
    </MasterPage>
  )
}
