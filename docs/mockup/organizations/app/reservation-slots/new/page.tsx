'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { FormArea } from '@/components/common/FormArea'
import { FormInputField } from '@/components/common/FormField'
import { FormSelectField } from '@/components/common/FormField'
import { SwitchField } from '@/components/common/SwitchField'
import { PageContent } from '@/components/common/PageContent'
import MasterPage from '@/components/layout/MasterPage'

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

export default function NewReservationSlotPage() {
  const router = useRouter()
  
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
    const { name, value, type } = e.target
    
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'capacity' 
        ? parseInt(value) || 0 
        : value 
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    // 実際はAPIに保存リクエストを送信
    console.log('新しい予約枠を作成:', formData)
    alert('予約枠を作成しました！ (モック)')
    router.push('/reservation-slots') // 一覧ページに戻る
  }

  return (
    <MasterPage>
      <PageContent className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <FormPageHeader backHref="/reservation-slots" />
          <Button onClick={handleSubmit} className="flex items-center">
            <Save className="h-4 w-4 mr-2" />
            保存
          </Button>
        </div>

        <form onSubmit={handleSubmit}>
          <FormArea
            title="予約枠追加"
            description="新しい予約枠の情報を入力してください"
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
