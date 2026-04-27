export interface StoreHours {
  monday: string
  tuesday: string
  wednesday: string
  thursday: string
  friday: string
  saturday: string
  sunday: string
  holiday: string
}

export interface Store {
  id: number
  code: string
  name: string
  postalCode: string
  prefecture: string
  address: string
  phone: string
  hours: StoreHours
  status: 'active' | 'inactive'
}

// モックデータ
const mockStoreData: Store[] = [
  { 
    id: 1,
    code: 'ST001',
    name: '本店',
    postalCode: '150-0043',
    prefecture: '東京都',
    address: '渋谷区道玄坂1-2-3', 
    phone: '03-1234-5678',
    hours: {
      monday: '9:00-21:00',
      tuesday: '9:00-21:00',
      wednesday: '9:00-21:00',
      thursday: '9:00-21:00',
      friday: '9:00-21:00',
      saturday: '10:00-20:00',
      sunday: '10:00-20:00',
      holiday: '10:00-18:00'
    },
    status: 'active' 
  },
  { 
    id: 2,
    code: 'ST002',
    name: '新宿店',
    postalCode: '160-0022',
    prefecture: '東京都',
    address: '新宿区新宿3-1-1', 
    phone: '03-2345-6789',
    hours: {
      monday: '10:00-22:00',
      tuesday: '10:00-22:00',
      wednesday: '10:00-22:00',
      thursday: '10:00-22:00',
      friday: '10:00-22:00',
      saturday: '10:00-22:00',
      sunday: '10:00-22:00',
      holiday: '定休日'
    },
    status: 'active' 
  },
  { 
    id: 3,
    code: 'ST003',
    name: '池袋店',
    postalCode: '171-0021',
    prefecture: '東京都',
    address: '豊島区池袋1-1-1', 
    phone: '03-3456-7890',
    hours: {
      monday: '9:30-20:30',
      tuesday: '9:30-20:30',
      wednesday: '定休日',
      thursday: '9:30-20:30',
      friday: '9:30-20:30',
      saturday: '9:30-20:30',
      sunday: '9:30-20:30',
      holiday: '9:30-18:00'
    },
    status: 'inactive' 
  },
]

export type { Store }

// ローカルストレージから店舗データを取得
export const getStoreData = (): Store[] => {
  if (typeof window === 'undefined') return mockStoreData
  
  const stored = localStorage.getItem('storeData')
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch (error) {
      console.error('Failed to parse store data:', error)
    }
  }
  
  // 初回アクセス時はモックデータを保存
  localStorage.setItem('storeData', JSON.stringify(mockStoreData))
  return mockStoreData
}

// 店舗データをローカルストレージに保存
export const saveStoreData = (storeData: Store[]): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem('storeData', JSON.stringify(storeData))
}

// 店舗を削除
export const deleteStore = (id: number): boolean => {
  const currentData = getStoreData()
  const filteredData = currentData.filter(store => store.id !== id)
  
  if (filteredData.length === currentData.length) return false
  
  saveStoreData(filteredData)
  return true
}

// 店舗を検索
export const searchStore = (query: string): Store[] => {
  const data = getStoreData()
  if (!query.trim()) return data
  
  const lowerQuery = query.toLowerCase()
  return data.filter(store => 
    store.name.toLowerCase().includes(lowerQuery) ||
    store.code.toLowerCase().includes(lowerQuery) ||
    store.address.toLowerCase().includes(lowerQuery) ||
    store.phone.includes(query)
  )
}

