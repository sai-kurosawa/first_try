'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Save, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { FormArea } from '@/components/common/FormArea'
import { FormInputField } from '@/components/common/FormField'
import { FormSelectField } from '@/components/common/FormField'
import { SwitchField } from '@/components/common/SwitchField'
import { PageContent } from '@/components/common/PageContent'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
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
}

interface ReservationSlotFormData {
  storeId: string
  courseId: string
  date: string
  startTime: string
  endTime: string
  capacity: number
  status: 'active' | 'inactive'
  isRecurring: boolean
  recurringPattern: string
}

export default function EditReservationSlotPage() {
  const router = useRouter()
  const params = useParams()
  const slotId = params.id as string

  const [slot, setSlot] = useState<ReservationSlot | null>(null)
  const [formData, setFormData] = useState<ReservationSlotFormData>({
    storeId: '',
    courseId: '',
    date: '',
    startTime: '',
    endTime: '',
    capacity: 10,
    status: 'active',
    isRecurring: false,
    recurringPattern: 'weekly',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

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

  useEffect(() => {
    // モックデータから予約枠情報を取得
    const mockSlots: ReservationSlot[] = [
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
      },
    ]

    const foundSlot = mockSlots.find(s => s.id === slotId)
    
    if (foundSlot) {
      setSlot(foundSlot)
      setFormData({
        storeId: foundSlot.storeId,
        courseId: foundSlot.courseId,
        date: foundSlot.date,
        startTime: foundSlot.startTime,
        endTime: foundSlot.endTime,
        capacity: foundSlot.capacity,
        status: foundSlot.status,
        isRecurring: foundSlot.isRecurring,
        recurringPattern: foundSlot.recurringPattern || 'weekly',
      })
    } else {
      router.push('/reservation-slots')
    }
  }, [slotId, router])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.storeId.trim()) {
      newErrors.storeId = '店舗は必須です'
    }

    if (!formData.courseId.trim()) {
      newErrors.courseId = 'コースは必須です'
    }

    if (!formData.date.trim()) {
      newErrors.date = '日付は必須です'
    }

    if (!formData.startTime.trim()) {
      newErrors.startTime = '開始時間は必須です'
    }

    if (!formData.endTime.trim()) {
      newErrors.endTime = '終了時間は必須です'
    }

    if (formData.capacity <= 0) {
      newErrors.capacity = '定員は1名以上である必要があります'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'capacity' 
        ? parseInt(value) || 0 
        : value 
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !slot) return

    setIsLoading(true)

    try {
      // 実際はAPIに保存リクエストを送信
      console.log('予約枠を更新:', formData)
      alert('予約枠を更新しました！ (モック)')
      router.push('/reservation-slots')
    } catch (error) {
      console.error('Failed to update slot:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (!slot) {
    return (
      <MasterPage>
        <PageContent>
          <LoadingSpinner message="予約枠情報を読み込み中..." />
        </PageContent>
      </MasterPage>
    )
  }

  return (
    <MasterPage>
      <PageContent className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <FormPageHeader backHref="/reservation-slots" />
          <div className="flex gap-3">
            <Link href="/reservation-slots">
              <Button type="button" variant="outline">
                <X className="h-4 w-4 mr-2" />
                キャンセル
              </Button>
            </Link>
            <Button type="submit" onClick={handleSubmit} disabled={isLoading}>
              <Save className="h-4 w-4 mr-2" />
              {isLoading ? '保存中...' : '保存'}
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <FormArea
            title="予約枠情報"
            description="予約枠の情報を編集してください"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormSelectField
                label="店舗"
                name="storeId"
                required
                value={formData.storeId}
                onChange={handleChange}
                error={errors.storeId}
                options={[
                  { value: '', label: '店舗を選択' },
                  ...stores.map(store => ({ value: store.id, label: store.name }))
                ]}
              />

              <FormSelectField
                label="コース"
                name="courseId"
                required
                value={formData.courseId}
                onChange={handleChange}
                error={errors.courseId}
                options={[
                  { value: '', label: 'コースを選択' },
                  ...courses.map(course => ({ value: course.id, label: course.name }))
                ]}
              />

              <FormInputField
                label="日付"
                name="date"
                type="date"
                required
                value={formData.date}
                onChange={handleChange}
                error={errors.date}
              />

              <FormInputField
                label="開始時間"
                name="startTime"
                type="time"
                required
                value={formData.startTime}
                onChange={handleChange}
                error={errors.startTime}
              />

              <FormInputField
                label="終了時間"
                name="endTime"
                type="time"
                required
                value={formData.endTime}
                onChange={handleChange}
                error={errors.endTime}
              />

              <FormInputField
                label="定員"
                name="capacity"
                type="number"
                required
                min="1"
                value={formData.capacity.toString()}
                onChange={handleChange}
                error={errors.capacity}
                placeholder="定員を入力"
              />

              <FormSelectField
                label="ステータス"
                name="status"
                value={formData.status}
                onChange={handleChange}
                options={[
                  { value: 'active', label: '予約可能' },
                  { value: 'inactive', label: '予約停止' }
                ]}
              />
            </div>

            <div className="border-t pt-6">
              <p className="text-lg font-medium text-gray-900 mb-4">繰り返し設定</p>
              
              <div className="space-y-4">
                <SwitchField
                  label="繰り返し予約枠として設定"
                  checked={formData.isRecurring}
                  onChange={(checked) => setFormData(prev => ({ ...prev, isRecurring: checked }))}
                />

                {formData.isRecurring && (
                  <FormSelectField
                    label="繰り返しパターン"
                    name="recurringPattern"
                    value={formData.recurringPattern}
                    onChange={handleChange}
                    options={[
                      { value: 'weekly', label: '毎週' },
                      { value: 'daily', label: '毎日' },
                      { value: 'monthly', label: '毎月' }
                    ]}
                  />
                )}
              </div>
            </div>
          </FormArea>
        </form>
      </PageContent>
    </MasterPage>
  )
}
