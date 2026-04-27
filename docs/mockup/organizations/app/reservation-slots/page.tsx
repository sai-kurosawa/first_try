'use client'

import { useState, useEffect } from 'react'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { FormSelectField } from '@/components/common/FormField'
import { ReservationSlotTable } from '@/components/reservation-slots/ReservationSlotTable'
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog'
import MasterPage from '@/components/layout/MasterPage'

interface ReservationSlot {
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

export default function ReservationSlotsPage() {
  const [slots, setSlots] = useState<ReservationSlot[]>([
    // 本店の予約枠
    {
      id: '1',
      storeId: '1',
      storeName: '本店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      date: '2025-10-15',
      startTime: '10:00',
      endTime: '11:00',
      capacity: 15,
      bookedCount: 8,
      status: 'active',
      isRecurring: false,
      createdAt: new Date('2025-10-01'),
      updatedAt: new Date('2025-10-01'),
    },
    {
      id: '2',
      storeId: '1',
      storeName: '本店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      date: '2025-10-22',
      startTime: '10:00',
      endTime: '11:00',
      capacity: 15,
      bookedCount: 12,
      status: 'active',
      isRecurring: false,
      createdAt: new Date('2025-10-01'),
      updatedAt: new Date('2025-10-01'),
    },
    {
      id: '3',
      storeId: '1',
      storeName: '本店',
      courseId: '4',
      courseName: 'ピラティス',
      date: '2025-10-18',
      startTime: '14:00',
      endTime: '14:50',
      capacity: 10,
      bookedCount: 4,
      status: 'active',
      isRecurring: true,
      recurringPattern: 'weekly',
      createdAt: new Date('2025-10-01'),
      updatedAt: new Date('2025-10-01'),
    },
    {
      id: '4',
      storeId: '1',
      storeName: '本店',
      courseId: '2',
      courseName: 'パワーリフティング',
      date: '2025-11-05',
      startTime: '18:00',
      endTime: '19:30',
      capacity: 8,
      bookedCount: 5,
      status: 'active',
      isRecurring: true,
      recurringPattern: 'weekly',
      createdAt: new Date('2025-11-01'),
      updatedAt: new Date('2025-11-01'),
    },
    {
      id: '5',
      storeId: '1',
      storeName: '本店',
      courseId: '3',
      courseName: 'HIIT（高強度インターバルトレーニング）',
      date: '2025-11-10',
      startTime: '07:00',
      endTime: '07:45',
      capacity: 12,
      bookedCount: 10,
      status: 'active',
      isRecurring: true,
      recurringPattern: 'weekly',
      createdAt: new Date('2025-11-01'),
      updatedAt: new Date('2025-11-01'),
    },
    // 新宿店の予約枠
    {
      id: '6',
      storeId: '2',
      storeName: '新宿店',
      courseId: '2',
      courseName: 'パワーリフティング',
      date: '2025-10-20',
      startTime: '19:00',
      endTime: '20:30',
      capacity: 8,
      bookedCount: 6,
      status: 'active',
      isRecurring: true,
      recurringPattern: 'weekly',
      createdAt: new Date('2025-10-01'),
      updatedAt: new Date('2025-10-01'),
    },
    {
      id: '7',
      storeId: '2',
      storeName: '新宿店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      date: '2025-10-25',
      startTime: '11:00',
      endTime: '12:00',
      capacity: 15,
      bookedCount: 3,
      status: 'active',
      isRecurring: false,
      createdAt: new Date('2025-10-01'),
      updatedAt: new Date('2025-10-01'),
    },
    {
      id: '8',
      storeId: '2',
      storeName: '新宿店',
      courseId: '4',
      courseName: 'ピラティス',
      date: '2025-11-08',
      startTime: '13:00',
      endTime: '13:50',
      capacity: 10,
      bookedCount: 8,
      status: 'active',
      isRecurring: true,
      recurringPattern: 'weekly',
      createdAt: new Date('2025-11-01'),
      updatedAt: new Date('2025-11-01'),
    },
    {
      id: '9',
      storeId: '2',
      storeName: '新宿店',
      courseId: '5',
      courseName: 'ボクシングフィットネス',
      date: '2025-11-12',
      startTime: '20:00',
      endTime: '21:00',
      capacity: 16,
      bookedCount: 2,
      status: 'active',
      isRecurring: false,
      createdAt: new Date('2025-11-01'),
      updatedAt: new Date('2025-11-01'),
    },
    // 池袋店の予約枠
    {
      id: '10',
      storeId: '3',
      storeName: '池袋店',
      courseId: '3',
      courseName: 'HIIT（高強度インターバルトレーニング）',
      date: '2025-10-25',
      startTime: '18:00',
      endTime: '18:45',
      capacity: 12,
      bookedCount: 0,
      status: 'inactive',
      isRecurring: false,
      createdAt: new Date('2025-10-01'),
      updatedAt: new Date('2025-10-01'),
    },
    {
      id: '11',
      storeId: '3',
      storeName: '池袋店',
      courseId: '1',
      courseName: '初心者向けヨガクラス',
      date: '2025-11-03',
      startTime: '09:00',
      endTime: '10:00',
      capacity: 15,
      bookedCount: 7,
      status: 'active',
      isRecurring: true,
      recurringPattern: 'weekly',
      createdAt: new Date('2025-11-01'),
      updatedAt: new Date('2025-11-01'),
    },
    {
      id: '12',
      storeId: '3',
      storeName: '池袋店',
      courseId: '4',
      courseName: 'ピラティス',
      date: '2025-11-15',
      startTime: '15:00',
      endTime: '15:50',
      capacity: 10,
      bookedCount: 10,
      status: 'active',
      isRecurring: false,
      createdAt: new Date('2025-11-01'),
      updatedAt: new Date('2025-11-01'),
    },
  ])
  
  const [dateFilter, setDateFilter] = useState('')
  const [storeFilter, setStoreFilter] = useState('')
  const [courseFilter, setCourseFilter] = useState('')
  const [showCalendar, setShowCalendar] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1)
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  const [filteredSlots, setFilteredSlots] = useState<ReservationSlot[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [slotToDelete, setSlotToDelete] = useState<ReservationSlot | null>(null)

  useEffect(() => {
    let filtered = slots

    // 日付フィルター
    if (dateFilter) {
      filtered = filtered.filter(slot => slot.date === dateFilter)
    }

    // 店舗フィルター
    if (storeFilter) {
      filtered = filtered.filter(slot => slot.storeId === storeFilter)
    }

    // コースフィルター
    if (courseFilter) {
      filtered = filtered.filter(slot => slot.courseId === courseFilter)
    }

    setFilteredSlots(filtered)
  }, [slots, dateFilter, storeFilter, courseFilter])

  const handleDelete = (slot: ReservationSlot) => {
    setSlotToDelete(slot)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (slotToDelete) {
      const updated = slots.filter(slot => slot.id !== slotToDelete.id)
      setSlots(updated)
      setDeleteDialogOpen(false)
      setSlotToDelete(null)
    }
  }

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

  return (
    <MasterPage>
      <PageContent>
        {/* カレンダー */}
        {showCalendar && (
          <Card className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 w-96">
            <div className="p-6">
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
                  const hasSlots = slots.some(slot => slot.date === dateStr)
                  
                  return (
                    <Button
                      key={day}
                      variant={isSelected ? 'default' : 'ghost'}
                      onClick={() => selectDate(day)}
                      className={`h-8 text-sm ${
                        isSelected
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : hasSlots
                          ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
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
          </Card>
        )}
        
        <PageHeader 
          title="予約枠管理"
          actionLabel="予約枠追加"
          actionHref="/reservation-slots/new"
        />

        {/* フィルター */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex flex-wrap gap-4 items-end justify-between">
            <div className="flex flex-wrap gap-4 items-end flex-1">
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
              
              <div className="flex-shrink-0 w-48">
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

              <div className="flex-shrink-0 w-64">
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
            </div>
            
            <div className="flex-shrink-0">
              <Button 
                variant="outline"
                onClick={() => {
                  setDateFilter('')
                  setStoreFilter('')
                  setCourseFilter('')
                }}
                disabled={!dateFilter && !storeFilter && !courseFilter}
                className="px-4 py-2 h-10"
              >
                クリア
              </Button>
            </div>
          </div>
        </div>

        {/* 予約枠一覧 */}
        <ReservationSlotTable
          slots={filteredSlots}
          onDelete={handleDelete}
        />

        {/* 削除確認ダイアログ */}
        <DeleteConfirmDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          title="予約枠を削除"
          description="この予約枠を削除してもよろしいですか？この操作は取り消すことができません。"
          onConfirm={confirmDelete}
          confirmLabel="削除する"
        />
      </PageContent>
    </MasterPage>
  )
}
