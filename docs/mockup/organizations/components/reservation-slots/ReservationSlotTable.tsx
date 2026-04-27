'use client'

import * as React from "react"
import Link from "next/link"
import { Calendar, Clock, Users, Store, MoreVertical, Eye } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export interface ReservationSlot {
  id: string
  storeId: string
  storeName: string
  courseId: string
  courseName: string
  date: string
  startTime: string
  endTime: string
  capacity: number
  bookedCount: number
  status: 'active' | 'inactive'
  isRecurring: boolean
  recurringPattern?: string
  createdAt: Date
  updatedAt: Date
}

export interface ReservationSlotTableProps {
  slots: ReservationSlot[]
  onViewDetails?: (slot: ReservationSlot) => void
  onDelete?: (slot: ReservationSlot) => void
}

export const ReservationSlotTable: React.FC<ReservationSlotTableProps> = ({
  slots,
  onViewDetails,
  onDelete,
}) => {
  const getStatusBadgeVariant = (status: string) => {
    return status === 'active' ? 'default' : 'secondary'
  }

  const getStatusText = (status: string) => {
    return status === 'active' ? '予約可能' : '予約停止'
  }

  const getAvailabilityRate = (bookedCount: number, capacity: number) => {
    return Math.round((bookedCount / capacity) * 100)
  }

  const getAvailabilityColor = (rate: number) => {
    if (rate >= 80) return 'text-red-600'
    if (rate >= 50) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getStoreBadgeColor = (storeId: string) => {
    switch (storeId) {
      case '1':
        return 'bg-blue-100 text-blue-800'
      case '2':
        return 'bg-green-100 text-green-800'
      case '3':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                店舗
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                コース名
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                日付
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                時間
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                定員
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                予約状況
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                ステータス
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                繰り返し
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {slots.map((slot) => {
              const availabilityRate = getAvailabilityRate(slot.bookedCount, slot.capacity)
              return (
                <TableRow 
                  key={slot.id} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => onViewDetails?.(slot)}
                >
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <Badge className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStoreBadgeColor(slot.storeId)}`}>
                      <Store className="h-3 w-3 mr-1" />
                      {slot.storeName}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <div className="text-sm font-medium text-gray-900">
                      {slot.courseName}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <div className="flex items-center text-sm text-gray-900">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(slot.date).toLocaleDateString('ja-JP')}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <div className="flex items-center text-sm text-gray-900">
                      <Clock className="h-4 w-4 mr-1" />
                      {slot.startTime} - {slot.endTime}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <div className="flex items-center text-sm text-gray-900">
                      <Users className="h-4 w-4 mr-1" />
                      {slot.capacity}名
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <div className="text-sm">
                      <div className="flex items-center">
                        <span className="text-gray-900">
                          {slot.bookedCount}/{slot.capacity}
                        </span>
                        <span className={`ml-2 text-xs ${getAvailabilityColor(availabilityRate)}`}>
                          ({availabilityRate}%)
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <Badge variant={getStatusBadgeVariant(slot.status)}>
                      {getStatusText(slot.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    {slot.isRecurring ? (
                      <Badge variant="outline">
                        {slot.recurringPattern === 'weekly' ? '毎週' : '毎日'}
                      </Badge>
                    ) : (
                      <span className="text-sm text-gray-500">単発</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right py-4 align-middle" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">メニューを開く</span>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/reservation-slots/${slot.id}/edit`}>
                            <Eye className="h-4 w-4 mr-2" />
                            編集
                          </Link>
                        </DropdownMenuItem>
                        {onDelete && (
                          <DropdownMenuItem 
                            onClick={() => onDelete(slot)}
                            className="text-red-600 cursor-pointer"
                          >
                            削除
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

