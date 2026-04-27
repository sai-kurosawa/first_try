'use client'

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export interface UtmSourceData {
  source: string
  snsType: string
  campaign: string
  storeId: string
  storeName: string
  visits: number
  reservations: number
  conversionRate: number
}

export interface AnalyticsData {
  totalVisits: number
  reservationStarted: number
  reservationCompleted: number
  conversionRate: number
}

export interface AnalyticsTableProps {
  utmData: UtmSourceData[]
  funnelData: AnalyticsData
  getSnsIcon: (snsType: string) => string
  getProgressBarColor: (rate: number) => string
}

export const AnalyticsTable: React.FC<AnalyticsTableProps> = ({
  utmData,
  funnelData,
  getSnsIcon,
  getProgressBarColor,
}) => {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              店舗
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              SNS
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              キャンペーン
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider text-right">
              アクセス数
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider text-right">
              予約完了数
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              コンバージョン率
            </TableHead>
            <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              割合
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {utmData.map((data, index) => {
            const percentage = (data.visits / funnelData.totalVisits) * 100
            return (
              <TableRow key={index} className="hover:bg-gray-50">
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <Badge className="bg-blue-100 text-blue-800">
                    {data.storeName}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <Badge className={getSnsIcon(data.snsType)}>
                    {data.snsType}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <div>
                    <div className="text-sm text-gray-900">{data.campaign}</div>
                    <div className="text-xs text-gray-500">utm_source: {data.source}</div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle text-right">
                  <div className="text-sm font-medium text-gray-900">{data.visits.toLocaleString()}</div>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle text-right">
                  <div className="text-sm font-medium text-gray-900">{data.reservations.toLocaleString()}</div>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <div className="flex items-center">
                    <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className={`h-2 rounded-full ${getProgressBarColor(data.conversionRate)}`}
                        style={{ width: `${Math.min(data.conversionRate * 5, 100)}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900">{data.conversionRate}%</span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <div className="flex items-center">
                    <div className="w-32 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="h-2 rounded-full bg-blue-600"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-900">{percentage.toFixed(1)}%</span>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3} className="px-6 py-4 text-sm font-medium text-gray-900">
              合計
            </TableCell>
            <TableCell className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-gray-900">
              {funnelData.totalVisits.toLocaleString()}
            </TableCell>
            <TableCell className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-gray-900">
              {funnelData.reservationCompleted.toLocaleString()}
            </TableCell>
            <TableCell className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
              {funnelData.conversionRate}%
            </TableCell>
            <TableCell className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
              100%
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}

