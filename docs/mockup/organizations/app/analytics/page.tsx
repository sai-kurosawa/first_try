'use client'

import { useState } from 'react'
import { TrendingUp, Users, CheckCircle, ArrowRight, Calendar } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { FormSelectField } from '@/components/common/FormField'
import { AnalyticsTable } from '@/components/analytics/AnalyticsTable'
import MasterPage from '@/components/layout/MasterPage'

interface AnalyticsData {
  totalVisits: number
  reservationStarted: number
  reservationCompleted: number
  conversionRate: number
}

interface UtmSourceData {
  source: string
  snsType: string
  campaign: string
  storeId: string
  storeName: string
  visits: number
  reservations: number
  conversionRate: number
}

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState('30')
  const [selectedStore, setSelectedStore] = useState<string>('all')

  const stores = [
    { id: 'all', name: '全店舗' },
    { id: '1', name: '渋谷店' },
    { id: '2', name: '新宿店' },
    { id: '3', name: '池袋店' },
  ]

  // 全UTM別アクセスデータ
  const allUtmData: UtmSourceData[] = [
    {
      source: 'instagram',
      snsType: 'Instagram',
      campaign: '新春キャンペーン2025',
      storeId: '1',
      storeName: '渋谷店',
      visits: 450,
      reservations: 75,
      conversionRate: 16.7
    },
    {
      source: 'instagram',
      snsType: 'Instagram',
      campaign: '秋のキャンペーン',
      storeId: '3',
      storeName: '池袋店',
      visits: 400,
      reservations: 67,
      conversionRate: 16.8
    },
    {
      source: 'facebook',
      snsType: 'Facebook',
      campaign: '春の体験レッスンキャンペーン',
      storeId: '1',
      storeName: '渋谷店',
      visits: 380,
      reservations: 55,
      conversionRate: 14.5
    },
    {
      source: 'facebook',
      snsType: 'Facebook',
      campaign: 'ダイエットプログラム',
      storeId: '2',
      storeName: '新宿店',
      visits: 240,
      reservations: 34,
      conversionRate: 14.2
    },
    {
      source: 'line',
      snsType: 'LINE',
      campaign: '友だち限定クーポン',
      storeId: '2',
      storeName: '新宿店',
      visits: 320,
      reservations: 42,
      conversionRate: 13.1
    },
    {
      source: 'line',
      snsType: 'LINE',
      campaign: 'LINEクーポン',
      storeId: '3',
      storeName: '池袋店',
      visits: 200,
      reservations: 26,
      conversionRate: 13.0
    },
    {
      source: 'twitter',
      snsType: 'Twitter',
      campaign: '夏のダイエット応援',
      storeId: '2',
      storeName: '新宿店',
      visits: 310,
      reservations: 18,
      conversionRate: 5.8
    },
    {
      source: 'direct',
      snsType: 'その他',
      campaign: '直接アクセス',
      storeId: '1',
      storeName: '渋谷店',
      visits: 150,
      reservations: 7,
      conversionRate: 4.7
    },
  ]

  // 店舗でフィルタリング
  const filteredUtmData = selectedStore === 'all'
    ? allUtmData
    : allUtmData.filter(data => data.storeId === selectedStore)

  // ファネルデータ（フィルター済み）
  const totalVisits = filteredUtmData.reduce((sum, data) => sum + data.visits, 0)
  const totalReservations = filteredUtmData.reduce((sum, data) => sum + data.reservations, 0)
  const funnelData: AnalyticsData = {
    totalVisits: totalVisits,
    reservationStarted: Math.round(totalVisits * 0.35),
    reservationCompleted: totalReservations,
    conversionRate: totalVisits > 0 ? parseFloat(((totalReservations / totalVisits) * 100).toFixed(1)) : 0
  }

  // 表示用UTMデータ
  const utmData = filteredUtmData

  const getSnsIcon = (snsType: string) => {
    switch (snsType) {
      case 'Instagram':
        return 'bg-pink-100 text-pink-800'
      case 'Facebook':
        return 'bg-blue-100 text-blue-800'
      case 'Twitter':
        return 'bg-sky-100 text-sky-800'
      case 'LINE':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getProgressBarColor = (rate: number) => {
    if (rate >= 15) return 'bg-green-500'
    if (rate >= 10) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <MasterPage>
      <PageContent>
        <div className="flex items-center justify-between mb-6">
          <PageHeader title="アクセス解析" />
          <div className="flex items-center gap-4">
            <div className="w-48">
              <FormSelectField
                label="店舗"
                name="store"
                value={selectedStore}
                onChange={(e) => setSelectedStore(e.target.value)}
                options={stores.map((store) => ({
                  value: store.id,
                  label: store.name
                }))}
              />
            </div>
            <div className="w-48">
              <FormSelectField
                label="期間"
                name="dateRange"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                options={[
                  { value: '7', label: '過去7日間' },
                  { value: '30', label: '過去30日間' },
                  { value: '90', label: '過去90日間' },
                  { value: '365', label: '過去1年' }
                ]}
              />
            </div>
          </div>
        </div>

        {/* コンバージョンファネル */}
        <div className="mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                コンバージョンファネル
              </CardTitle>
              <CardDescription>
                サイト訪問から予約完了までの流れ
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* ステップ1: 総アクセス数 */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <Users className="h-5 w-5 text-blue-600 mr-2" />
                      <p className="font-medium text-gray-900">サイト訪問</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">{funnelData.totalVisits.toLocaleString()}</div>
                      <div className="text-sm text-gray-500">100%</div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-8">
                    <div className="bg-blue-600 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium" style={{ width: '100%' }}>
                      {funnelData.totalVisits.toLocaleString()}人
                    </div>
                  </div>
                </div>

                {/* 矢印 */}
                <div className="flex justify-center">
                  <ArrowRight className="h-6 w-6 text-gray-400 transform rotate-90" />
                </div>

                {/* ステップ2: 予約開始 */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <Calendar className="h-5 w-5 text-purple-600 mr-2" />
                      <p className="font-medium text-gray-900">予約フォーム開始</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">{funnelData.reservationStarted.toLocaleString()}</div>
                      <div className="text-sm text-gray-500">
                        {((funnelData.reservationStarted / funnelData.totalVisits) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-8">
                    <div 
                      className="bg-purple-600 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium" 
                      style={{ width: `${(funnelData.reservationStarted / funnelData.totalVisits) * 100}%` }}
                    >
                      {funnelData.reservationStarted.toLocaleString()}人
                    </div>
                  </div>
                </div>

                {/* 矢印 */}
                <div className="flex justify-center">
                  <ArrowRight className="h-6 w-6 text-gray-400 transform rotate-90" />
                </div>

                {/* ステップ3: 予約完了 */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                      <p className="font-medium text-gray-900">予約完了</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">{funnelData.reservationCompleted.toLocaleString()}</div>
                      <div className="text-sm text-gray-500">
                        {((funnelData.reservationCompleted / funnelData.totalVisits) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-8">
                    <div 
                      className="bg-green-600 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium" 
                      style={{ width: `${(funnelData.reservationCompleted / funnelData.totalVisits) * 100}%` }}
                    >
                      {funnelData.reservationCompleted.toLocaleString()}人
                    </div>
                  </div>
                </div>

                {/* 総合コンバージョン率 */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-green-900">総合コンバージョン率</p>
                    <p className="text-2xl font-bold text-green-700">{funnelData.conversionRate}%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* UTM別アクセス解析 */}
        <Card>
          <CardHeader>
            <CardTitle>流入元別アクセス解析</CardTitle>
            <CardDescription>
              UTMパラメータ別のアクセス数と予約完了数
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnalyticsTable
              utmData={utmData}
              funnelData={funnelData}
              getSnsIcon={getSnsIcon}
              getProgressBarColor={getProgressBarColor}
            />
          </CardContent>
        </Card>

        {/* サマリーカード */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mt-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <div>
                    <p className="text-sm font-medium text-gray-500 truncate">
                      総アクセス数
                    </p>
                    <p className="text-2xl font-bold text-gray-900">{funnelData.totalVisits.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <div>
                    <p className="text-sm font-medium text-gray-500 truncate">
                      予約開始数
                    </p>
                    <p className="text-2xl font-bold text-gray-900">{funnelData.reservationStarted.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">
                      {((funnelData.reservationStarted / funnelData.totalVisits) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <div>
                    <p className="text-sm font-medium text-gray-500 truncate">
                      予約完了数
                    </p>
                    <p className="text-2xl font-bold text-gray-900">{funnelData.reservationCompleted.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">
                      {((funnelData.reservationCompleted / funnelData.totalVisits) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <div>
                    <p className="text-sm font-medium text-gray-500 truncate">
                      コンバージョン率
                    </p>
                    <p className="text-2xl font-bold text-orange-600">{funnelData.conversionRate}%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* SNS別パフォーマンス比較 */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>SNS別パフォーマンス</CardTitle>
            <CardDescription>
              各SNSからの流入とコンバージョンを比較
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {utmData.slice(0, 4).map((data, index) => {
                const percentage = (data.visits / funnelData.totalVisits) * 100
                return (
                  <div key={index} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <Badge className="bg-blue-100 text-blue-800">
                          {data.storeName}
                        </Badge>
                        <Badge className={getSnsIcon(data.snsType)}>
                          {data.snsType}
                        </Badge>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{data.campaign}</div>
                          <div className="text-xs text-gray-500">
                            {data.visits.toLocaleString()}アクセス / {data.reservations.toLocaleString()}予約
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-gray-900">{percentage.toFixed(1)}%</div>
                        <div className="text-xs text-gray-500">全体の割合</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <div className="text-xs text-gray-500 mb-1">アクセス割合</div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full bg-blue-600"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="text-xs text-gray-500 mb-1">CV率: {data.conversionRate}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${getProgressBarColor(data.conversionRate)}`}
                            style={{ width: `${Math.min(data.conversionRate * 5, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </PageContent>
    </MasterPage>
  )
}

