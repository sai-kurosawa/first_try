'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Calendar, Clock, Users, CheckCircle, XCircle, ChevronLeft, ChevronRight, Store, FileDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { SearchArea } from '@/components/common/SearchArea'
import { FormSelectField } from '@/components/common/FormField'
import { ReservationTable } from '@/components/reservations/ReservationTable'
import { DetailContainer } from '@/components/common/DetailContainer'
import { DetailSection } from '@/components/common/DetailSection'
import { DetailField } from '@/components/common/DetailField'
import { DetailGrid } from '@/components/common/DetailGrid'
import MasterPage from '@/components/layout/MasterPage'

type SortField = 'store' | 'customer' | 'status' | 'date' | null
type SortOrder = 'asc' | 'desc'

interface Reservation {
  id: string
  storeId: string
  storeName: string
  courseId: string
  courseName: string
  slotId: string
  date: string
  startTime: string
  endTime: string
  customerName: string
  customerNameKana: string
  customerEmail: string
  customerPhone: string
  participantCount: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  createdAt: Date
  updatedAt: Date
  notes?: string
}

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([
    // 本店の予約
    {
      id: '1',
      storeId: '1',
      storeName: '本店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      slotId: '1',
      date: '2025-10-15',
      startTime: '10:00',
      endTime: '11:00',
      customerName: '山田 花子',
      customerNameKana: 'ヤマダ ハナコ',
      customerEmail: 'yamada@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-10-10'),
      updatedAt: new Date('2025-10-10'),
      notes: '初回参加の方です'
    },
    {
      id: '2',
      storeId: '1',
      storeName: '本店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      slotId: '2',
      date: '2025-10-22',
      startTime: '10:00',
      endTime: '11:00',
      customerName: '田中 美咲',
      customerNameKana: 'タナカ ミサキ',
      customerEmail: 'tanaka@example.com',
      customerPhone: '090-3456-7890',
      participantCount: 2,
      status: 'pending',
      createdAt: new Date('2025-10-20'),
      updatedAt: new Date('2025-10-20'),
      notes: 'お友達と一緒に参加'
    },
    {
      id: '3',
      storeId: '1',
      storeName: '本店',
      courseId: '4',
      courseName: 'ピラティス',
      slotId: '3',
      date: '2025-10-18',
      startTime: '14:00',
      endTime: '14:50',
      customerName: '鈴木 一郎',
      customerNameKana: 'スズキ イチロウ',
      customerEmail: 'suzuki@example.com',
      customerPhone: '090-4567-8901',
      participantCount: 1,
      status: 'cancelled',
      createdAt: new Date('2025-10-12'),
      updatedAt: new Date('2025-10-16'),
    },
    {
      id: '4',
      storeId: '1',
      storeName: '本店',
      courseId: '2',
      courseName: 'パワーリフティング',
      slotId: '4',
      date: '2025-11-05',
      startTime: '18:00',
      endTime: '19:30',
      customerName: '伊藤 健太',
      customerNameKana: 'イトウ ケンタ',
      customerEmail: 'ito@example.com',
      customerPhone: '090-6789-0123',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-11-01'),
      updatedAt: new Date('2025-11-01'),
    },
    // 新宿店の予約
    {
      id: '5',
      storeId: '2',
      storeName: '新宿店',
      courseId: '2',
      courseName: 'パワーリフティング',
      slotId: '6',
      date: '2025-10-20',
      startTime: '19:00',
      endTime: '20:30',
      customerName: '佐藤 太郎',
      customerNameKana: 'サトウ タロウ',
      customerEmail: 'sato@example.com',
      customerPhone: '090-2345-6789',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-10-18'),
      updatedAt: new Date('2025-10-18'),
    },
    {
      id: '6',
      storeId: '2',
      storeName: '新宿店',
      courseId: '4',
      courseName: 'ピラティス',
      slotId: '8',
      date: '2025-11-08',
      startTime: '13:00',
      endTime: '13:50',
      customerName: '中村 優子',
      customerNameKana: 'ナカムラ ユウコ',
      customerEmail: 'nakamura@example.com',
      customerPhone: '090-7890-1234',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-11-05'),
      updatedAt: new Date('2025-11-05'),
    },
    {
      id: '7',
      storeId: '2',
      storeName: '新宿店',
      courseId: '5',
      courseName: 'ボクシングフィットネス',
      slotId: '9',
      date: '2025-11-12',
      startTime: '20:00',
      endTime: '21:00',
      customerName: '小林 慎一',
      customerNameKana: 'コバヤシ シンイチ',
      customerEmail: 'kobayashi@example.com',
      customerPhone: '090-8901-2345',
      participantCount: 1,
      status: 'pending',
      createdAt: new Date('2025-11-10'),
      updatedAt: new Date('2025-11-10'),
    },
    // 池袋店の予約
    {
      id: '8',
      storeId: '3',
      storeName: '池袋店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      slotId: '11',
      date: '2025-10-25',
      startTime: '09:00',
      endTime: '10:00',
      customerName: '高橋 さくら',
      customerNameKana: 'タカハシ サクラ',
      customerEmail: 'takahashi@example.com',
      customerPhone: '090-5678-9012',
      participantCount: 1,
      status: 'completed',
      createdAt: new Date('2025-10-20'),
      updatedAt: new Date('2025-10-25'),
    },
    {
      id: '9',
      storeId: '3',
      storeName: '池袋店',
      courseId: '4',
      courseName: 'ピラティス',
      slotId: '12',
      date: '2025-11-15',
      startTime: '15:00',
      endTime: '15:50',
      customerName: '山田 麻衣',
      customerNameKana: 'ヤマダ マイ',
      customerEmail: 'yamada.m@example.com',
      customerPhone: '090-9012-3456',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-11-12'),
      updatedAt: new Date('2025-11-12'),
    },
    // 追加のモックデータ（本店）
    {
      id: '10',
      storeId: '1',
      storeName: '本店',
      courseId: '3',
      courseName: 'HIIT（高強度インターバルトレーニング）',
      slotId: '13',
      date: '2025-10-16',
      startTime: '07:00',
      endTime: '07:45',
      customerName: '阿部 真理',
      customerNameKana: 'アベ マリ',
      customerEmail: 'abe@example.com',
      customerPhone: '090-1111-2222',
      participantCount: 1,
      status: 'completed',
      createdAt: new Date('2025-10-14'),
      updatedAt: new Date('2025-10-16'),
    },
    {
      id: '11',
      storeId: '1',
      storeName: '本店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      slotId: '14',
      date: '2025-10-28',
      startTime: '11:00',
      endTime: '12:00',
      customerName: '加藤 恵',
      customerNameKana: 'カトウ メグミ',
      customerEmail: 'kato@example.com',
      customerPhone: '090-2222-3333',
      participantCount: 2,
      status: 'pending',
      createdAt: new Date('2025-10-26'),
      updatedAt: new Date('2025-10-26'),
    },
    {
      id: '12',
      storeId: '1',
      storeName: '本店',
      courseId: '5',
      courseName: 'ボクシングフィットネス',
      slotId: '15',
      date: '2025-11-03',
      startTime: '17:00',
      endTime: '18:00',
      customerName: '渡辺 拓也',
      customerNameKana: 'ワタナベ タクヤ',
      customerEmail: 'watanabe@example.com',
      customerPhone: '090-3333-4444',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-11-01'),
      updatedAt: new Date('2025-11-01'),
    },
    {
      id: '13',
      storeId: '1',
      storeName: '本店',
      courseId: '2',
      courseName: 'パワーリフティング',
      slotId: '16',
      date: '2025-11-10',
      startTime: '20:00',
      endTime: '21:30',
      customerName: '鈴木 美咲',
      customerNameKana: 'スズキ ミサキ',
      customerEmail: 'suzuki.m@example.com',
      customerPhone: '090-4444-5555',
      participantCount: 1,
      status: 'cancelled',
      createdAt: new Date('2025-11-05'),
      updatedAt: new Date('2025-11-08'),
    },
    // 追加のモックデータ（新宿店）
    {
      id: '14',
      storeId: '2',
      storeName: '新宿店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      slotId: '17',
      date: '2025-10-17',
      startTime: '08:00',
      endTime: '09:00',
      customerName: '井上 由美',
      customerNameKana: 'イノウエ ユミ',
      customerEmail: 'inoue@example.com',
      customerPhone: '090-5555-6666',
      participantCount: 1,
      status: 'completed',
      createdAt: new Date('2025-10-15'),
      updatedAt: new Date('2025-10-17'),
    },
    {
      id: '15',
      storeId: '2',
      storeName: '新宿店',
      courseId: '3',
      courseName: 'HIIT（高強度インターバルトレーニング）',
      slotId: '18',
      date: '2025-10-24',
      startTime: '18:00',
      endTime: '18:45',
      customerName: '大野 翔太',
      customerNameKana: 'オオノ ショウタ',
      customerEmail: 'oono@example.com',
      customerPhone: '090-6666-7777',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-10-22'),
      updatedAt: new Date('2025-10-22'),
    },
    {
      id: '16',
      storeId: '2',
      storeName: '新宿店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      slotId: '19',
      date: '2025-11-02',
      startTime: '10:00',
      endTime: '11:00',
      customerName: '木村 愛',
      customerNameKana: 'キムラ アイ',
      customerEmail: 'kimura@example.com',
      customerPhone: '090-7777-8888',
      participantCount: 3,
      status: 'pending',
      createdAt: new Date('2025-10-30'),
      updatedAt: new Date('2025-10-30'),
    },
    {
      id: '17',
      storeId: '2',
      storeName: '新宿店',
      courseId: '4',
      courseName: 'ピラティス',
      slotId: '20',
      date: '2025-11-14',
      startTime: '16:00',
      endTime: '16:50',
      customerName: '佐々木 隆',
      customerNameKana: 'ササキ タカシ',
      customerEmail: 'sasaki@example.com',
      customerPhone: '090-8888-9999',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-11-12'),
      updatedAt: new Date('2025-11-12'),
    },
    // 追加のモックデータ（池袋店）
    {
      id: '18',
      storeId: '3',
      storeName: '池袋店',
      courseId: '2',
      courseName: 'パワーリフティング',
      slotId: '21',
      date: '2025-10-19',
      startTime: '19:00',
      endTime: '20:30',
      customerName: '岡田 健',
      customerNameKana: 'オカダ ケン',
      customerEmail: 'okada@example.com',
      customerPhone: '090-9999-0000',
      participantCount: 1,
      status: 'completed',
      createdAt: new Date('2025-10-17'),
      updatedAt: new Date('2025-10-19'),
    },
    {
      id: '19',
      storeId: '3',
      storeName: '池袋店',
      courseId: '3',
      courseName: 'HIIT（高強度インターバルトレーニング）',
      slotId: '22',
      date: '2025-10-26',
      startTime: '06:00',
      endTime: '06:45',
      customerName: '前田 由香',
      customerNameKana: 'マエダ ユカ',
      customerEmail: 'maeda@example.com',
      customerPhone: '090-0000-1111',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-10-24'),
      updatedAt: new Date('2025-10-24'),
    },
    {
      id: '20',
      storeId: '3',
      storeName: '池袋店',
      courseId: '5',
      courseName: 'ボクシングフィットネス',
      slotId: '23',
      date: '2025-11-01',
      startTime: '19:00',
      endTime: '20:00',
      customerName: '長谷川 進',
      customerNameKana: 'ハセガワ ススム',
      customerEmail: 'hasegawa@example.com',
      customerPhone: '090-1234-5670',
      participantCount: 1,
      status: 'cancelled',
      createdAt: new Date('2025-10-28'),
      updatedAt: new Date('2025-10-31'),
    },
    {
      id: '21',
      storeId: '3',
      storeName: '池袋店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      slotId: '24',
      date: '2025-11-07',
      startTime: '14:00',
      endTime: '15:00',
      customerName: '内田 綾',
      customerNameKana: 'ウチダ アヤ',
      customerEmail: 'uchida@example.com',
      customerPhone: '090-2345-6701',
      participantCount: 1,
      status: 'pending',
      createdAt: new Date('2025-11-05'),
      updatedAt: new Date('2025-11-05'),
    },
    {
      id: '22',
      storeId: '3',
      storeName: '池袋店',
      courseId: '4',
      courseName: 'ピラティス',
      slotId: '25',
      date: '2025-11-20',
      startTime: '11:00',
      endTime: '11:50',
      customerName: '山田 太郎',
      customerNameKana: 'ヤマダ タロウ',
      customerEmail: 'yamada.t@example.com',
      customerPhone: '090-3456-7012',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-11-18'),
      updatedAt: new Date('2025-11-18'),
    },
    // 同じ名前の顧客（ソート確認用）
    {
      id: '23',
      storeId: '1',
      storeName: '本店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      slotId: '26',
      date: '2025-10-21',
      startTime: '13:00',
      endTime: '14:00',
      customerName: '田中 一郎',
      customerNameKana: 'タナカ イチロウ',
      customerEmail: 'tanaka.i@example.com',
      customerPhone: '090-4567-8023',
      participantCount: 1,
      status: 'pending',
      createdAt: new Date('2025-10-19'),
      updatedAt: new Date('2025-10-19'),
    },
    {
      id: '24',
      storeId: '2',
      storeName: '新宿店',
      courseId: '2',
      courseName: 'パワーリフティング',
      slotId: '27',
      date: '2025-10-30',
      startTime: '21:00',
      endTime: '22:30',
      customerName: '田中 花子',
      customerNameKana: 'タナカ ハナコ',
      customerEmail: 'tanaka.h@example.com',
      customerPhone: '090-5678-9034',
      participantCount: 1,
      status: 'confirmed',
      createdAt: new Date('2025-10-28'),
      updatedAt: new Date('2025-10-28'),
    },
  ])
  
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [storeFilter, setStoreFilter] = useState('')
  const [courseFilter, setCourseFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [filteredReservations, setFilteredReservations] = useState<Reservation[]>([])
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [showCalendar, setShowCalendar] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1)
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  const [sortField, setSortField] = useState<SortField>(null)
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')

  useEffect(() => {
    let filtered = reservations

    // テキスト検索（顧客名、メールアドレス）
    if (searchQuery.trim()) {
      filtered = filtered.filter(reservation =>
        reservation.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reservation.customerEmail.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // ステータスフィルター
    if (statusFilter) {
      filtered = filtered.filter(reservation => reservation.status === statusFilter)
    }

    // 店舗フィルター
    if (storeFilter) {
      filtered = filtered.filter(reservation => reservation.storeId === storeFilter)
    }

    // コースフィルター
    if (courseFilter) {
      filtered = filtered.filter(reservation => reservation.courseId === courseFilter)
    }

    // 日付フィルター
    if (dateFilter) {
      filtered = filtered.filter(reservation => reservation.date === dateFilter)
    }

    // ソート処理
    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        let compareValue = 0
        
        switch (sortField) {
          case 'store':
            compareValue = a.storeName.localeCompare(b.storeName)
            break
          case 'customer':
            compareValue = a.customerNameKana.localeCompare(b.customerNameKana)
            break
          case 'status':
            const statusOrder = { pending: 0, confirmed: 1, completed: 2, cancelled: 3 }
            compareValue = statusOrder[a.status] - statusOrder[b.status]
            break
          case 'date':
            const dateA = new Date(`${a.date} ${a.startTime}`)
            const dateB = new Date(`${b.date} ${b.startTime}`)
            compareValue = dateA.getTime() - dateB.getTime()
            break
        }
        
        return sortOrder === 'asc' ? compareValue : -compareValue
      })
    }

    setFilteredReservations(filtered)
  }, [reservations, searchQuery, statusFilter, storeFilter, courseFilter, dateFilter, sortField, sortOrder])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // 同じフィールドをクリックした場合は昇順・降順を切り替え
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      // 違うフィールドをクリックした場合は新しいフィールドで昇順に
      setSortField(field)
      setSortOrder('asc')
    }
  }

  const handleStatusChange = (reservationId: string, newStatus: Reservation['status']) => {
    setReservations(prev => 
      prev.map(reservation => 
        reservation.id === reservationId 
          ? { ...reservation, status: newStatus, updatedAt: new Date() }
          : reservation
      )
    )
  }

  const handleViewDetails = (reservation: Reservation) => {
    setSelectedReservation(reservation)
    setDetailDialogOpen(true)
  }

  const handleExportCSV = () => {
    // CSVヘッダー
    const headers = ['予約ID', '店舗', 'コース', '予約日', '開始時刻', '終了時刻', '顧客名', '顧客名カナ', 'メールアドレス', '電話番号', '参加人数', 'ステータス', '作成日時']
    
    // CSVデータ
    const csvData = filteredReservations.map(reservation => [
      reservation.id,
      reservation.storeName,
      reservation.courseName,
      reservation.date,
      reservation.startTime,
      reservation.endTime,
      reservation.customerName,
      reservation.customerNameKana,
      reservation.customerEmail,
      reservation.customerPhone,
      reservation.participantCount,
      getStatusLabel(reservation.status),
      reservation.createdAt.toLocaleString('ja-JP')
    ])
    
    // CSVファイル生成
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')
    
    // BOM付きUTF-8でエンコード
    const bom = new Uint8Array([0xEF, 0xBB, 0xBF])
    const blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' })
    
    // ダウンロード
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `reservations_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getStatusLabel = (status: Reservation['status']) => {
    switch (status) {
      case 'pending': return '予約待ち'
      case 'confirmed': return '予約確定'
      case 'cancelled': return 'キャンセル'
      case 'completed': return '完了'
      default: return status
    }
  }

  // カレンダー関連の関数
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate()
  }

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month - 1, 1).getDay()
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (currentMonth === 1) {
        setCurrentMonth(12)
        setCurrentYear(currentYear - 1)
      } else {
        setCurrentMonth(currentMonth - 1)
      }
    } else {
      if (currentMonth === 12) {
        setCurrentMonth(1)
        setCurrentYear(currentYear + 1)
      } else {
        setCurrentMonth(currentMonth + 1)
      }
    }
  }

  const goToToday = () => {
    const today = new Date()
    setCurrentYear(today.getFullYear())
    setCurrentMonth(today.getMonth() + 1)
  }

  const selectDate = (day: number) => {
    const dateStr = `${currentYear}-${currentMonth.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`
    setDateFilter(dateStr)
    setShowCalendar(false)
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'default'
      case 'pending':
        return 'secondary'
      case 'cancelled':
        return 'destructive'
      case 'completed':
        return 'outline'
      default:
        return 'secondary'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '予約待ち'
      case 'confirmed':
        return '予約確定'
      case 'cancelled':
        return 'キャンセル'
      case 'completed':
        return '完了'
      default:
        return status
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-3 w-3 mr-1" />
      case 'pending':
        return <Clock className="h-3 w-3 mr-1" />
      case 'cancelled':
        return <XCircle className="h-3 w-3 mr-1" />
      case 'completed':
        return <CheckCircle className="h-3 w-3 mr-1" />
      default:
        return null
    }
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

  const stores = [
    { id: '1', name: '本店' },
    { id: '2', name: '新宿店' },
    { id: '3', name: '池袋店' },
  ]

  const courses = [
    { id: '1', name: '初心者向けヨガクラス' },
    { id: '2', name: 'パワーリフティング' },
    { id: '3', name: 'HIIT（高強度インターバルトレーニング）' },
    { id: '4', name: 'ピラティス' },
    { id: '5', name: 'ボクシングフィットネス' },
  ]

  const statuses = [
    { value: 'pending', label: '予約待ち' },
    { value: 'confirmed', label: '予約確定' },
    { value: 'cancelled', label: 'キャンセル' },
    { value: 'completed', label: '完了' },
  ]

  return (
    <MasterPage>
      <PageContent>
        {/* カレンダー */}
        {showCalendar && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-white rounded-lg shadow-lg border border-gray-200 p-6 w-96">
            {/* カレンダーヘッダー */}
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateMonth('prev')}
                className="flex items-center px-3 py-2 text-sm"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <h3 className="text-lg font-semibold text-gray-900">
                {currentYear}年{currentMonth}月
              </h3>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateMonth('next')}
                className="flex items-center px-3 py-2 text-sm"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* カレンダーグリッド */}
            <div className="grid grid-cols-7 gap-1 mb-4">
              {['日', '月', '火', '水', '木', '金', '土'].map(day => (
                <div key={day} className="text-center text-xs font-medium text-gray-600 py-2">
                  {day}
                </div>
              ))}
              
              {Array.from({ length: getFirstDayOfMonth(currentYear, currentMonth) }, (_, i) => (
                <div key={`empty-${i}`} className="h-8"></div>
              ))}
              
              {Array.from({ length: getDaysInMonth(currentYear, currentMonth) }, (_, i) => {
                const day = i + 1
                const dateStr = `${currentYear}-${currentMonth.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`
                const isSelected = dateFilter === dateStr
                const hasReservations = reservations.some(reservation => reservation.date === dateStr)
                
                return (
                  <Button
                    key={day}
                    variant="ghost"
                    onClick={() => selectDate(day)}
                    className={`h-8 text-sm rounded-md transition-all duration-200 ${
                      isSelected
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : hasReservations
                        ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                        : 'text-gray-700 hover:bg-gray-100 border border-transparent hover:border-gray-200'
                    }`}
                  >
                    {day}
                  </Button>
                )
              })}
            </div>

            {/* カレンダーフッター */}
            <div className="flex justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={goToToday}
                className="px-3 py-2 text-sm"
              >
                今日
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCalendar(false)}
                className="px-3 py-2 text-sm"
              >
                閉じる
              </Button>
            </div>
          </div>
        )}

        <PageHeader title="予約管理" />

        {/* 検索・フィルター */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex flex-wrap gap-4 items-end justify-between">
            <div className="flex flex-wrap gap-4 items-end flex-1">
              <div className="flex-shrink-0" style={{ minWidth: '320px' }}>
                <SearchArea
                  searchTerm={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSearch={() => {}}
                  onClear={() => setSearchQuery('')}
                  placeholder="顧客名・メールアドレス..."
                />
              </div>
              <div className="flex-shrink-0 w-40">
                <FormSelectField
                  label=""
                  name="status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  options={[
                    { value: '', label: 'ステータスを選択' },
                    ...statuses.map(status => ({ value: status.value, label: status.label }))
                  ]}
                />
              </div>
              <div className="flex-shrink-0 w-40">
                <FormSelectField
                  label=""
                  name="store"
                  value={storeFilter}
                  onChange={(e) => setStoreFilter(e.target.value)}
                  options={[
                    { value: '', label: '店舗を選択' },
                    ...stores.map(store => ({ value: store.id, label: store.name }))
                  ]}
                />
              </div>
              <div className="flex-shrink-0 w-48">
                <FormSelectField
                  label=""
                  name="course"
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  options={[
                    { value: '', label: 'コースを選択' },
                    ...courses.map(course => ({ value: course.id, label: course.name }))
                  ]}
                />
              </div>
              <div className="flex-shrink-0">
                <Button
                  variant="outline"
                  onClick={() => setShowCalendar(!showCalendar)}
                  className="px-3 py-2 h-10"
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  カレンダー
                </Button>
              </div>
            </div>
            
            <div className="flex-shrink-0">
              <Button 
                variant="outline"
                onClick={() => {
                  setSearchQuery('')
                  setStatusFilter('')
                  setStoreFilter('')
                  setCourseFilter('')
                  setDateFilter('')
                }}
                disabled={!searchQuery && !statusFilter && !storeFilter && !courseFilter && !dateFilter}
                className="px-4 py-2 h-10"
              >
                クリア
              </Button>
            </div>
          </div>
        </div>

        {/* CSV発行ボタン */}
        <div className="flex justify-end">
          <Button 
            onClick={handleExportCSV}
            size="sm"
            variant="outline"
            className="flex items-center"
            disabled={filteredReservations.length === 0}
          >
            <FileDown className="h-3.5 w-3.5 mr-1.5" />
            CSVを発行
          </Button>
        </div>

        {/* 予約一覧 */}
        <ReservationTable
          reservationList={filteredReservations}
          onViewDetails={handleViewDetails}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          getStatusBadgeVariant={getStatusBadgeVariant}
          getStatusText={getStatusText}
          getStatusIcon={getStatusIcon}
          getStoreBadgeColor={getStoreBadgeColor}
        />

        {/* 予約詳細ダイアログ */}
        <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>予約詳細</DialogTitle>
              <DialogDescription>
                予約ID: {selectedReservation?.id}
              </DialogDescription>
            </DialogHeader>
            
            {selectedReservation && (
              <DetailContainer>
                {/* コース情報 */}
                <DetailSection title="コース情報">
                  <DetailGrid>
                    <DetailField label="店舗">{selectedReservation.storeName}</DetailField>
                    <DetailField label="コース名">{selectedReservation.courseName}</DetailField>
                    <DetailField label="ステータス">
                      <Badge variant={getStatusBadgeVariant(selectedReservation.status)}>
                        {getStatusIcon(selectedReservation.status)}
                        {getStatusText(selectedReservation.status)}
                      </Badge>
                    </DetailField>
                  </DetailGrid>
                </DetailSection>

                {/* 日時情報 */}
                <DetailSection title="日時情報">
                  <DetailGrid>
                    <DetailField label="開催日">
                      {new Date(selectedReservation.date).toLocaleDateString('ja-JP')}
                    </DetailField>
                    <DetailField label="時間">
                      {selectedReservation.startTime} - {selectedReservation.endTime}
                    </DetailField>
                  </DetailGrid>
                </DetailSection>

                {/* 顧客情報 */}
                <DetailSection title="顧客情報">
                  <DetailGrid>
                    <DetailField label="氏名">{selectedReservation.customerName}</DetailField>
                    <DetailField label="フリガナ">{selectedReservation.customerNameKana}</DetailField>
                    <DetailField label="参加人数">{selectedReservation.participantCount}名</DetailField>
                    <DetailField label="メールアドレス">{selectedReservation.customerEmail}</DetailField>
                    <DetailField label="電話番号" className="col-span-2">
                      {selectedReservation.customerPhone}
                    </DetailField>
                  </DetailGrid>
                </DetailSection>

                {/* 備考 */}
                {selectedReservation.notes && (
                  <DetailSection title="備考">
                    <div className="text-sm text-gray-900">{selectedReservation.notes}</div>
                  </DetailSection>
                )}

                {/* 予約履歴 */}
                <DetailSection title="予約履歴">
                  <DetailField label="予約作成日時">
                    {selectedReservation.createdAt.toLocaleString('ja-JP')}
                  </DetailField>
                  <DetailField label="最終更新日時">
                    {selectedReservation.updatedAt.toLocaleString('ja-JP')}
                  </DetailField>
                </DetailSection>
              </DetailContainer>
            )}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
                閉じる
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageContent>
    </MasterPage>
  )
}