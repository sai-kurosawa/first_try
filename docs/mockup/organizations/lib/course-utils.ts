export interface Course {
  id: string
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
  createdAt: Date
  updatedAt: Date
}

// モックデータ
const mockCourseData: Course[] = [
  {
    id: '1',
    code: 'C001',
    name: '初心者向けヨガクラス',
    category: 'ヨガ',
    capacity: 15,
    price: 2000,
    status: 'published',
    duration: 60,
    description: '初心者でも安心して参加できるヨガクラスです。',
    content: '基本のポーズから始まり、呼吸法、瞑想まで幅広く学べます。',
    items: 'ヨガマット、動きやすい服装、タオル',
    notes: '怪我や持病がある方は事前にご相談ください。',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    code: 'C002',
    name: 'パワーリフティング',
    category: 'ウェイトトレーニング',
    capacity: 8,
    price: 3000,
    status: 'published',
    duration: 90,
    description: '筋力向上を目的としたパワーリフティングクラス。',
    content: 'スクワット、ベンチプレス、デッドリフトの3種目を中心としたトレーニング。',
    items: 'トレーニングウェア、タオル、水分補給用の飲み物',
    notes: '初心者の方はフォーム指導を重視します。',
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
  },
  {
    id: '3',
    code: 'C003',
    name: 'HIIT（高強度インターバルトレーニング）',
    category: '有酸素運動',
    capacity: 12,
    price: 2500,
    status: 'published',
    duration: 45,
    description: '短時間で効率的な脂肪燃焼を目指すHIITクラス。',
    content: '高強度運動と休憩を繰り返すインターバルトレーニング。',
    items: '動きやすい服装、タオル、水分補給用の飲み物',
    notes: '心拍数が上がるため、体調が優れない場合は参加をお控えください。',
    createdAt: new Date('2024-02-10'),
    updatedAt: new Date('2024-02-10'),
  },
  {
    id: '4',
    code: 'C004',
    name: 'ピラティス',
    category: 'ピラティス',
    capacity: 10,
    price: 2200,
    status: 'published',
    duration: 50,
    description: 'コアを鍛えて姿勢改善を目指すピラティスクラス。',
    content: 'コアマッスルを中心とした体幹トレーニングとストレッチ。',
    items: '動きやすい服装、タオル',
    notes: 'マットはレンタル可能です。',
    createdAt: new Date('2024-02-15'),
    updatedAt: new Date('2024-02-15'),
  },
  {
    id: '5',
    code: 'C005',
    name: 'ボクシングフィットネス',
    category: '格闘技系',
    capacity: 16,
    price: 2800,
    status: 'draft',
    duration: 60,
    description: 'ボクシングの動きを取り入れたフィットネスクラス。',
    content: 'パンチ、キックの基本動作とサンドバッグを使ったトレーニング。',
    items: 'トレーニングウェア、タオル、水分補給用の飲み物、手袋（レンタル可）',
    notes: '格闘技経験は不要です。',
    createdAt: new Date('2024-02-20'),
    updatedAt: new Date('2024-02-20'),
  },
]

export type { Course }

// ローカルストレージからコースデータを取得
export const getCourseData = (): Course[] => {
  if (typeof window === 'undefined') return mockCourseData
  
  const stored = localStorage.getItem('courseData')
  if (stored) {
    try {
      const data = JSON.parse(stored)
      return data.map((course: any) => ({
        ...course,
        createdAt: new Date(course.createdAt),
        updatedAt: new Date(course.updatedAt),
      }))
    } catch (error) {
      console.error('Failed to parse course data:', error)
    }
  }
  
  // 初回アクセス時はモックデータを保存
  localStorage.setItem('courseData', JSON.stringify(mockCourseData))
  return mockCourseData
}

// コースデータをローカルストレージに保存
export const saveCourseData = (courseData: Course[]): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem('courseData', JSON.stringify(courseData))
}

// コースを削除
export const deleteCourse = (id: string): boolean => {
  const currentData = getCourseData()
  const filteredData = currentData.filter(course => course.id !== id)
  
  if (filteredData.length === currentData.length) return false
  
  saveCourseData(filteredData)
  return true
}

// コースを検索
export const searchCourse = (query: string): Course[] => {
  const data = getCourseData()
  if (!query.trim()) return data
  
  const lowerQuery = query.toLowerCase()
  return data.filter(course => 
    course.name.toLowerCase().includes(lowerQuery) ||
    course.description.toLowerCase().includes(lowerQuery) ||
    course.code.toLowerCase().includes(lowerQuery)
  )
}

