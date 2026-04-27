'use client'

import { useState, useEffect } from 'react'
import { MapPin, Phone, Clock } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { SearchFilterArea } from '@/components/common/SearchFilterArea'
import { StoreTable } from '@/components/stores/StoreTable'
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog'
import { DetailContainer } from '@/components/common/DetailContainer'
import { DetailSection } from '@/components/common/DetailSection'
import { DetailField } from '@/components/common/DetailField'
import { DetailFieldWithIcon } from '@/components/common/DetailFieldWithIcon'
import { DetailGrid } from '@/components/common/DetailGrid'
import { DetailList, DetailListItem } from '@/components/common/DetailList'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import MasterPage from '@/components/layout/MasterPage'
import { getStoreData, deleteStore, searchStore, Store } from '@/lib/store-utils'

export default function StoresPage() {
  const [storeData, setStoreData] = useState<Store[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredData, setFilteredData] = useState<Store[]>([])
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [storeToDelete, setStoreToDelete] = useState<Store | null>(null)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [selectedStore, setSelectedStore] = useState<Store | null>(null)

  useEffect(() => {
    // クライアントサイドでのみ実行
    if (typeof window !== 'undefined') {
      // 古いデータをクリアして新しいモックデータを使用
      localStorage.removeItem('storeData')
      const data = getStoreData()
      setStoreData(data)
      setFilteredData(data)
    }
  }, [])

  useEffect(() => {
    let filtered = storeData

    // フリーテキスト検索
    if (searchTerm.trim()) {
      filtered = searchStore(searchTerm)
    }

    setFilteredData(filtered)
  }, [searchTerm, storeData])

  const handleSearch = () => {
    // 検索はuseEffectで自動実行されるため、ここでは何もしない
  }

  const handleClearSearch = () => {
    setSearchTerm('')
  }

  const handleDelete = (store: Store) => {
    setStoreToDelete(store)
    setDeleteDialogOpen(true)
  }

  const handleViewDetails = (store: Store) => {
    setSelectedStore(store)
    setDetailDialogOpen(true)
  }

  const confirmDelete = () => {
    if (storeToDelete) {
      const success = deleteStore(storeToDelete.id)
      if (success) {
        const updatedData = getStoreData()
        setStoreData(updatedData)
        if (searchTerm.trim()) {
          const results = searchStore(searchTerm)
          setFilteredData(results)
        } else {
          setFilteredData(updatedData)
        }
      }
    }
    setDeleteDialogOpen(false)
    setStoreToDelete(null)
  }

  const getStatusBadgeVariant = (status: string) => {
    return status === 'active' ? 'default' : 'secondary'
  }

  return (
    <MasterPage>
      <PageContent>
        <PageHeader
          title="店舗管理"
          actionLabel="店舗追加"
          actionHref="/stores/new"
        />

        <SearchFilterArea
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          onClear={handleClearSearch}
          searchPlaceholder="店舗名、コード、住所、電話番号で検索..."
        />

        <StoreTable
          storeList={filteredData}
          onDelete={handleDelete}
          onViewDetails={handleViewDetails}
          getStatusBadgeVariant={getStatusBadgeVariant}
        />
      </PageContent>

      {/* 店舗詳細ダイアログ */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>店舗詳細</DialogTitle>
            <DialogDescription>
              店舗コード: {selectedStore?.code}
            </DialogDescription>
          </DialogHeader>
          
          {selectedStore && (
            <DetailContainer>
              {/* 基本情報 */}
              <DetailSection title="基本情報">
                <DetailGrid cols={2}>
                  <DetailField label="店舗コード">
                    {selectedStore.code}
                  </DetailField>
                  <DetailField label="店舗名">
                    {selectedStore.name}
                  </DetailField>
                  <DetailField label="ステータス">
                    <Badge variant={getStatusBadgeVariant(selectedStore.status)}>
                      {selectedStore.status === 'active' ? '営業中' : '休業中'}
                    </Badge>
                  </DetailField>
                </DetailGrid>
              </DetailSection>

              {/* 住所情報 */}
              <DetailSection title="住所情報">
                <DetailFieldWithIcon icon={MapPin}>
                  〒{selectedStore.postalCode} {selectedStore.prefecture}{selectedStore.address}
                </DetailFieldWithIcon>
              </DetailSection>

              {/* 連絡先情報 */}
              <DetailSection title="連絡先情報">
                <DetailFieldWithIcon icon={Phone}>
                  {selectedStore.phone}
                </DetailFieldWithIcon>
              </DetailSection>

              {/* 営業時間 */}
              <DetailSection title="営業時間">
                <DetailFieldWithIcon icon={Clock}>
                  <DetailList>
                    <DetailListItem>月曜日: {selectedStore.hours.monday}</DetailListItem>
                    <DetailListItem>火曜日: {selectedStore.hours.tuesday}</DetailListItem>
                    <DetailListItem>水曜日: {selectedStore.hours.wednesday}</DetailListItem>
                    <DetailListItem>木曜日: {selectedStore.hours.thursday}</DetailListItem>
                    <DetailListItem>金曜日: {selectedStore.hours.friday}</DetailListItem>
                    <DetailListItem>土曜日: {selectedStore.hours.saturday}</DetailListItem>
                    <DetailListItem>日曜日: {selectedStore.hours.sunday}</DetailListItem>
                    <DetailListItem>祝日: {selectedStore.hours.holiday}</DetailListItem>
                  </DetailList>
                </DetailFieldWithIcon>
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

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="店舗を削除しますか？"
        description={storeToDelete ? `${storeToDelete.name} を削除します。この操作は取り消せません。` : ''}
        onConfirm={confirmDelete}
      />
    </MasterPage>
  )
}
