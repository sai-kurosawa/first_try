import { Staff, StaffFormData, mockStaffData } from './types'

export type { Staff }

// ローカルストレージからスタッフデータを取得
export const getStaffData = (): Staff[] => {
  if (typeof window === 'undefined') return mockStaffData
  
  const stored = localStorage.getItem('staffData')
  if (stored) {
    try {
      const data = JSON.parse(stored)
      return data.map((staff: any) => ({
        ...staff,
        createdAt: new Date(staff.createdAt),
        updatedAt: new Date(staff.updatedAt),
      }))
    } catch (error) {
      console.error('Failed to parse staff data:', error)
    }
  }
  
  // 初回アクセス時はモックデータを保存
  localStorage.setItem('staffData', JSON.stringify(mockStaffData))
  return mockStaffData
}

// スタッフデータをローカルストレージに保存
export const saveStaffData = (staffData: Staff[]): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem('staffData', JSON.stringify(staffData))
}

// 新しいスタッフを追加
export const addStaff = (staffData: StaffFormData): Staff => {
  const currentData = getStaffData()
  const newStaff: Staff = {
    ...staffData,
    id: Date.now().toString(),
    organization: 'サンプル事業者',
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  
  const updatedData = [...currentData, newStaff]
  saveStaffData(updatedData)
  return newStaff
}

// スタッフを更新
export const updateStaff = (id: string, updates: StaffFormData): Staff | null => {
  const currentData = getStaffData()
  const index = currentData.findIndex(staff => staff.id === id)
  
  if (index === -1) return null
  
  const updatedStaff: Staff = {
    ...currentData[index],
    ...updates,
    updatedAt: new Date(),
  }
  
  const updatedData = [...currentData]
  updatedData[index] = updatedStaff
  saveStaffData(updatedData)
  return updatedStaff
}

// スタッフを削除
export const deleteStaff = (id: string): boolean => {
  const currentData = getStaffData()
  const filteredData = currentData.filter(staff => staff.id !== id)
  
  if (filteredData.length === currentData.length) return false
  
  saveStaffData(filteredData)
  return true
}

// スタッフを検索
export const searchStaff = (query: string): Staff[] => {
  const data = getStaffData()
  if (!query.trim()) return data
  
  const lowerQuery = query.toLowerCase()
  return data.filter(staff => 
    staff.name.toLowerCase().includes(lowerQuery) ||
    staff.nameKana?.toLowerCase().includes(lowerQuery) ||
    staff.email.toLowerCase().includes(lowerQuery) ||
    staff.position?.toLowerCase().includes(lowerQuery) ||
    staff.phone?.includes(query)
  )
}
