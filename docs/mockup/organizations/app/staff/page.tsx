'use client'

import { useState, useEffect } from 'react'
import { ListArea } from '@/components/common/ListArea'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { SearchFilterArea } from '@/components/common/SearchFilterArea'
import { StaffTable } from '@/components/staff/StaffTable'
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog'
import MasterPage from '@/components/layout/MasterPage'
import { getStaffData, deleteStaff, searchStaff } from '@/lib/staff-utils'
import { Staff } from '@/lib/types'

export default function StaffPage() {
  const [staffData, setStaffData] = useState<Staff[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStore, setSelectedStore] = useState('')
  const [filteredData, setFilteredData] = useState<Staff[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [staffToDelete, setStaffToDelete] = useState<Staff | null>(null)

  useEffect(() => {
    // クライアントサイドでのみ実行
    if (typeof window !== 'undefined') {
      // 古いデータをクリアして新しいモックデータを使用
      localStorage.removeItem('staffData')
      const data = getStaffData()
      setStaffData(data)
      setFilteredData(data)
    }
  }, [])

  useEffect(() => {
    let filtered = staffData

    // フリーテキスト検索
    if (searchTerm.trim()) {
      filtered = searchStaff(searchTerm)
    }

    // 店舗フィルター
    if (selectedStore) {
      filtered = filtered.filter(staff => 
        staff.storeName && staff.storeName.includes(selectedStore)
      )
    }

    setFilteredData(filtered)
  }, [searchTerm, selectedStore, staffData])

  const handleSearch = () => {
    // 検索はuseEffectで自動実行されるため、ここでは何もしない
  }

  const handleClearSearch = () => {
    setSearchTerm('')
    setSelectedStore('')
  }

  const handleDelete = (staff: Staff) => {
    setStaffToDelete(staff)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (staffToDelete) {
      const success = deleteStaff(staffToDelete.id)
      if (success) {
        const updatedData = getStaffData()
        setStaffData(updatedData)
        if (searchTerm.trim()) {
          const results = searchStaff(searchTerm)
          setFilteredData(results)
        } else {
          setFilteredData(updatedData)
        }
      }
    }
    setDeleteDialogOpen(false)
    setStaffToDelete(null)
  }

  const getRoleBadgeVariant = (role: string) => {
    return role === 'admin' ? 'default' : 'secondary'
  }

  const getStatusBadgeVariant = (isActive: boolean) => {
    return isActive ? 'default' : 'secondary'
  }

  const availableStores = ['町田店', '相模原店', '横浜店', '橋本店', '八王子店']

  return (
    <MasterPage>
      <PageContent>
        <PageHeader
          title="スタッフ管理"
          actionLabel="スタッフ追加"
          actionHref="/staff/new"
        />

        <SearchFilterArea
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          onClear={handleClearSearch}
          searchPlaceholder="名前、フリガナ、メールアドレス、役職、電話番号で検索..."
          filterLabel="店舗でフィルター"
          filterName="store"
          filterValue={selectedStore}
          onFilterChange={(e) => setSelectedStore(e.target.value)}
          filterOptions={[
            { value: '', label: 'すべての店舗' },
            ...availableStores.map(store => ({ value: store, label: store }))
          ]}
        />

        <StaffTable
          staffList={filteredData}
          onDelete={handleDelete}
          getRoleBadgeVariant={getRoleBadgeVariant}
          getStatusBadgeVariant={getStatusBadgeVariant}
        />
      </PageContent>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="スタッフを削除しますか？"
        description={staffToDelete ? `${staffToDelete.name} を削除します。この操作は取り消せません。` : ''}
        onConfirm={confirmDelete}
      />
    </MasterPage>
  )
}
