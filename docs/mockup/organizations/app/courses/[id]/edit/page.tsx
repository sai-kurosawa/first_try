'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Save, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { PageContent } from '@/components/common/PageContent'
import { FormArea } from '@/components/common/FormArea'
import { FormInputField, FormSelectField, FormTextareaField } from '@/components/common/FormField'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import MasterPage from '@/components/layout/MasterPage'

interface CourseFormData {
  code: string
  name: string
  category: string
  capacity: number
  price: number
  status: 'published' | 'draft'
  duration: number
  description: string
  content: string
  items: string
  notes: string
}

export default function EditCoursePage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.id as string

  const [formData, setFormData] = useState<CourseFormData>({
    code: '',
    name: '',
    category: '',
    capacity: 10,
    price: 0,
    status: 'draft',
    duration: 60,
    description: '',
    content: '',
    items: '',
    notes: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // モックデータからコース情報を取得
    const mockCourses = [
      {
        id: '1',
        code: 'C001',
        name: '初心者向けヨガクラス',
        category: 'ヨガ',
        capacity: 15,
        price: 2000,
        status: 'published' as const,
        duration: 60,
        description: '初心者でも安心して参加できるヨガクラスです。',
        content: '基本のポーズから始まり、呼吸法、瞑想まで幅広く学べます。',
        items: 'ヨガマット、動きやすい服装、タオル',
        notes: '怪我や持病がある方は事前にご相談ください。',
      },
      {
        id: '2',
        code: 'C002',
        name: 'パワーリフティング',
        category: 'ウェイトトレーニング',
        capacity: 8,
        price: 3000,
        status: 'published' as const,
        duration: 90,
        description: '筋力向上を目的としたパワーリフティングクラス。',
        content: 'スクワット、ベンチプレス、デッドリフトの3種目を中心としたトレーニング。',
        items: 'トレーニングウェア、タオル、水分補給用の飲み物',
        notes: '初心者の方はフォーム指導を重視します。',
      },
      {
        id: '3',
        code: 'C003',
        name: 'HIIT（高強度インターバルトレーニング）',
        category: '有酸素運動',
        capacity: 12,
        price: 2500,
        status: 'published' as const,
        duration: 45,
        description: '短時間で効率的な脂肪燃焼を目指すHIITクラス。',
        content: '高強度運動と休憩を繰り返すインターバルトレーニング。',
        items: '動きやすい服装、タオル、水分補給用の飲み物',
        notes: '心拍数が上がるため、体調が優れない場合は参加をお控えください。',
      },
      {
        id: '4',
        code: 'C004',
        name: 'ピラティス',
        category: 'ピラティス',
        capacity: 10,
        price: 2200,
        status: 'published' as const,
        duration: 50,
        description: 'コアを鍛えて姿勢改善を目指すピラティスクラス。',
        content: 'コアマッスルを中心とした体幹トレーニングとストレッチ。',
        items: '動きやすい服装、タオル',
        notes: 'マットはレンタル可能です。',
      },
      {
        id: '5',
        code: 'C005',
        name: 'ボクシングフィットネス',
        category: '格闘技系',
        capacity: 16,
        price: 2800,
        status: 'draft' as const,
        duration: 60,
        description: 'ボクシングの動きを取り入れたフィットネスクラス。',
        content: 'パンチ、キックの基本動作とサンドバッグを使ったトレーニング。',
        items: 'トレーニングウェア、タオル、水分補給用の飲み物、手袋（レンタル可）',
        notes: '格闘技経験は不要です。',
      },
    ]

    const course = mockCourses.find(c => c.id === courseId)
    if (course) {
      setFormData({
        code: course.code,
        name: course.name,
        category: course.category,
        capacity: course.capacity,
        price: course.price,
        status: course.status,
        duration: course.duration,
        description: course.description,
        content: course.content,
        items: course.items,
        notes: course.notes,
      })
      setIsLoading(false)
    } else {
      router.push('/courses')
    }
  }, [courseId, router])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.code.trim()) {
      newErrors.code = 'コードは必須です'
    }

    if (!formData.name.trim()) {
      newErrors.name = 'コース名は必須です'
    }

    if (!formData.category.trim()) {
      newErrors.category = 'カテゴリは必須です'
    }

    if (!formData.description.trim()) {
      newErrors.description = '説明は必須です'
    }

    if (formData.capacity <= 0) {
      newErrors.capacity = '定員は1名以上である必要があります'
    }

    if (formData.price < 0) {
      newErrors.price = '料金は0円以上である必要があります'
    }

    if (formData.duration <= 0) {
      newErrors.duration = '所要時間は1分以上である必要があります'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'capacity' || name === 'price' || name === 'duration' 
        ? parseInt(value) || 0 
        : value 
    }))
  }

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    // 実際はAPIに保存リクエストを送信
    console.log('コースを更新:', formData)
    alert('コースを更新しました！ (モック)')
    router.push('/courses')
  }

  const categories = ['ヨガ', 'ウェイトトレーニング', '有酸素運動', 'ピラティス', '格闘技系', 'ダンス', 'ストレッチ', '筋力トレーニング']

  const categoryOptions = categories.map(category => ({ value: category, label: category }))

  if (isLoading) {
    return (
      <MasterPage>
        <PageContent>
          <LoadingSpinner message="読み込み中..." />
        </PageContent>
      </MasterPage>
    )
  }

  return (
    <MasterPage>
      <PageContent className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <FormPageHeader backHref="/courses" />
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => router.push('/courses')}>
              <X className="h-4 w-4 mr-2" />
              キャンセル
            </Button>
            <Button type="submit" onClick={handleSubmit}>
              <Save className="h-4 w-4 mr-2" />
              保存
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <FormArea
            title="コース編集"
            description="コースの情報を編集してください"
          >
            <FormInputField
              label="コード"
              name="code"
              required
              value={formData.code}
              onChange={handleInputChange}
              placeholder="C001"
              error={errors.code}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInputField
                label="コース名"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                placeholder="コース名を入力"
                error={errors.name}
              />

              <FormSelectField
                label="カテゴリ"
                name="category"
                required
                value={formData.category}
                onChange={handleSelectChange}
                options={[
                  { value: '', label: 'カテゴリを選択' },
                  ...categoryOptions
                ]}
                error={errors.category}
              />

              <FormInputField
                label="定員"
                name="capacity"
                type="number"
                required
                min="1"
                value={formData.capacity.toString()}
                onChange={handleInputChange}
                placeholder="定員を入力"
                error={errors.capacity}
              />

              <FormInputField
                label="料金"
                name="price"
                type="number"
                required
                min="0"
                value={formData.price.toString()}
                onChange={handleInputChange}
                placeholder="料金を入力"
                error={errors.price}
              />

              <FormInputField
                label="所要時間（分）"
                name="duration"
                type="number"
                required
                min="1"
                value={formData.duration.toString()}
                onChange={handleInputChange}
                placeholder="所要時間を入力"
                error={errors.duration}
              />

              <FormSelectField
                label="ステータス"
                name="status"
                value={formData.status}
                onChange={handleSelectChange}
                options={[
                  { value: 'draft', label: '下書き' },
                  { value: 'published', label: '公開中' }
                ]}
              />
            </div>

            <FormTextareaField
              label="説明"
              name="description"
              required
              rows={3}
              value={formData.description}
              onChange={handleTextareaChange}
              placeholder="コースの説明を入力"
              error={errors.description}
            />

            <FormTextareaField
              label="コース内容"
              name="content"
              rows={3}
              value={formData.content}
              onChange={handleTextareaChange}
              placeholder="コース内容を入力"
            />

            <FormTextareaField
              label="持ち物"
              name="items"
              rows={2}
              value={formData.items}
              onChange={handleTextareaChange}
              placeholder="必要な持ち物を入力"
            />

            <FormTextareaField
              label="注意事項"
              name="notes"
              rows={2}
              value={formData.notes}
              onChange={handleTextareaChange}
              placeholder="注意事項を入力"
            />
          </FormArea>
        </form>
      </PageContent>
    </MasterPage>
  )
}
