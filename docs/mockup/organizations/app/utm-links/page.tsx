'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { FormSelectField } from '@/components/common/FormField'
import { UtmLinkTable } from '@/components/utm-links/UtmLinkTable'
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog'
import { Card, CardContent } from '@/components/ui/card'
import MasterPage from '@/components/layout/MasterPage'

interface UtmLink {
  id: string
  storeId: string
  storeName: string
  snsType: string
  campaignName: string
  baseUrl: string
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmContent?: string
  utmTerm?: string
  generatedUrl: string
  createdAt: Date
  updatedAt: Date
}

export default function UtmLinksPage() {
  const [selectedStore, setSelectedStore] = useState<string>('all')
  const [utmLinks, setUtmLinks] = useState<UtmLink[]>([
    {
      id: '1',
      storeId: '1',
      storeName: '渋谷店',
      snsType: 'Instagram',
      campaignName: '新春キャンペーン2025',
      baseUrl: 'https://example.com/reservation',
      utmSource: 'instagram',
      utmMedium: 'social',
      utmCampaign: 'newyear2025',
      utmContent: 'story',
      generatedUrl: 'https://example.com/reservation?utm_source=instagram&utm_medium=social&utm_campaign=newyear2025&utm_content=story',
      createdAt: new Date('2025-01-05'),
      updatedAt: new Date('2025-01-05'),
    },
    {
      id: '2',
      storeId: '1',
      storeName: '渋谷店',
      snsType: 'Facebook',
      campaignName: '春の体験レッスンキャンペーン',
      baseUrl: 'https://example.com/reservation',
      utmSource: 'facebook',
      utmMedium: 'social',
      utmCampaign: 'spring_trial',
      utmContent: 'feed_post',
      generatedUrl: 'https://example.com/reservation?utm_source=facebook&utm_medium=social&utm_campaign=spring_trial&utm_content=feed_post',
      createdAt: new Date('2025-03-01'),
      updatedAt: new Date('2025-03-01'),
    },
    {
      id: '3',
      storeId: '2',
      storeName: '新宿店',
      snsType: 'Twitter',
      campaignName: '夏のダイエット応援',
      baseUrl: 'https://example.com/reservation',
      utmSource: 'twitter',
      utmMedium: 'social',
      utmCampaign: 'summer_diet',
      generatedUrl: 'https://example.com/reservation?utm_source=twitter&utm_medium=social&utm_campaign=summer_diet',
      createdAt: new Date('2025-06-01'),
      updatedAt: new Date('2025-06-01'),
    },
    {
      id: '4',
      storeId: '2',
      storeName: '新宿店',
      snsType: 'LINE',
      campaignName: '友だち限定クーポン',
      baseUrl: 'https://example.com/reservation',
      utmSource: 'line',
      utmMedium: 'messaging',
      utmCampaign: 'friend_coupon',
      utmContent: 'broadcast',
      generatedUrl: 'https://example.com/reservation?utm_source=line&utm_medium=messaging&utm_campaign=friend_coupon&utm_content=broadcast',
      createdAt: new Date('2025-07-15'),
      updatedAt: new Date('2025-07-15'),
    },
    {
      id: '5',
      storeId: '3',
      storeName: '池袋店',
      snsType: 'Instagram',
      campaignName: '秋のキャンペーン',
      baseUrl: 'https://example.com/reservation',
      utmSource: 'instagram',
      utmMedium: 'social',
      utmCampaign: 'autumn2025',
      utmContent: 'reel',
      generatedUrl: 'https://example.com/reservation?utm_source=instagram&utm_medium=social&utm_campaign=autumn2025&utm_content=reel',
      createdAt: new Date('2025-09-01'),
      updatedAt: new Date('2025-09-01'),
    },
  ])

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [linkToDelete, setLinkToDelete] = useState<UtmLink | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const stores = [
    { id: 'all', name: '全店舗' },
    { id: '1', name: '渋谷店' },
    { id: '2', name: '新宿店' },
    { id: '3', name: '池袋店' },
  ]

  const filteredLinks = selectedStore === 'all' 
    ? utmLinks 
    : utmLinks.filter(link => link.storeId === selectedStore)

  const handleDelete = (link: UtmLink) => {
    setLinkToDelete(link)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (linkToDelete) {
      const updated = utmLinks.filter(link => link.id !== linkToDelete.id)
      setUtmLinks(updated)
      setDeleteDialogOpen(false)
      setLinkToDelete(null)
    }
  }

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }


  return (
    <MasterPage>
      <PageContent>
        <PageHeader 
          title="SNSリンク管理"
          actionLabel="リンク追加"
          actionHref="/utm-links/new"
        />

        {/* フィルター */}
        <Card className="p-4">
          <CardContent className="p-0">
            <div className="flex flex-wrap gap-4 items-end justify-between">
              <div className="flex flex-wrap gap-4 items-end flex-1">
                <div className="flex-shrink-0 w-48">
                  <FormSelectField
                    label="店舗で絞り込み"
                    name="store"
                    value={selectedStore}
                    onChange={(e) => setSelectedStore(e.target.value)}
                    options={stores.map((store) => ({
                      value: store.id,
                      label: store.name
                    }))}
                  />
                </div>
              </div>
              <div className="flex-shrink-0 text-sm text-gray-500">
                {filteredLinks.length}件のリンク
              </div>
            </div>
          </CardContent>
        </Card>

        {/* UTMリンク一覧 */}
        <UtmLinkTable
          links={filteredLinks}
          copiedId={copiedId}
          onCopyUrl={handleCopyUrl}
          onDelete={handleDelete}
        />

        {/* 削除確認ダイアログ */}
        <DeleteConfirmDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          title="UTMリンクを削除"
          description="このUTMリンクを削除してもよろしいですか？この操作は取り消すことができません。"
          onConfirm={confirmDelete}
          confirmLabel="削除する"
        />
      </PageContent>
    </MasterPage>
  )
}

