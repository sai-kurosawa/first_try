'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Save, X, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { FormArea } from '@/components/common/FormArea'
import { FormInputField } from '@/components/common/FormField'
import { FormSelectField } from '@/components/common/FormField'
import { DetailField } from '@/components/common/DetailField'
import { PageContent } from '@/components/common/PageContent'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import MasterPage from '@/components/layout/MasterPage'

interface UtmLink {
  id: string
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

export default function EditUtmLinkPage() {
  const router = useRouter()
  const params = useParams()
  const linkId = params.id as string

  const [link, setLink] = useState<UtmLink | null>(null)
  const [formData, setFormData] = useState({
    snsType: '',
    campaignName: '',
    baseUrl: '',
    utmSource: '',
    utmMedium: 'social',
    utmCampaign: '',
    utmContent: '',
    utmTerm: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [generatedUrl, setGeneratedUrl] = useState('')
  const [copied, setCopied] = useState(false)

  const snsTypes = [
    { value: 'Instagram', utmSource: 'instagram' },
    { value: 'Facebook', utmSource: 'facebook' },
    { value: 'Twitter', utmSource: 'twitter' },
    { value: 'LINE', utmSource: 'line' },
    { value: 'YouTube', utmSource: 'youtube' },
    { value: 'TikTok', utmSource: 'tiktok' },
  ]

  const mediumTypes = [
    { value: 'social', label: 'ソーシャルメディア' },
    { value: 'messaging', label: 'メッセージング' },
    { value: 'video', label: '動画' },
    { value: 'display', label: 'ディスプレイ広告' },
  ]

  useEffect(() => {
    // モックデータからUTMリンク情報を取得
    const mockLinks: UtmLink[] = [
      {
        id: '1',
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
    ]

    const foundLink = mockLinks.find(l => l.id === linkId)
    
    if (foundLink) {
      setLink(foundLink)
      setFormData({
        snsType: foundLink.snsType,
        campaignName: foundLink.campaignName,
        baseUrl: foundLink.baseUrl,
        utmSource: foundLink.utmSource,
        utmMedium: foundLink.utmMedium,
        utmCampaign: foundLink.utmCampaign,
        utmContent: foundLink.utmContent || '',
        utmTerm: foundLink.utmTerm || '',
      })
    } else {
      router.push('/utm-links')
    }
  }, [linkId, router])

  useEffect(() => {
    // URLを自動生成
    if (formData.baseUrl && formData.utmSource && formData.utmMedium && formData.utmCampaign) {
      const params = new URLSearchParams()
      params.append('utm_source', formData.utmSource)
      params.append('utm_medium', formData.utmMedium)
      params.append('utm_campaign', formData.utmCampaign)
      if (formData.utmContent) params.append('utm_content', formData.utmContent)
      if (formData.utmTerm) params.append('utm_term', formData.utmTerm)
      
      setGeneratedUrl(`${formData.baseUrl}?${params.toString()}`)
    } else {
      setGeneratedUrl('')
    }
  }, [formData])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.snsType) {
      newErrors.snsType = 'SNSは必須です'
    }

    if (!formData.campaignName.trim()) {
      newErrors.campaignName = 'キャンペーン名は必須です'
    }

    if (!formData.baseUrl.trim()) {
      newErrors.baseUrl = 'ベースURLは必須です'
    }

    if (!formData.utmCampaign.trim()) {
      newErrors.utmCampaign = 'キャンペーンIDは必須です'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // エラーをクリア
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // エラーをクリア
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleSnsTypeChange = (snsType: string) => {
    const selected = snsTypes.find(s => s.value === snsType)
    if (selected) {
      setFormData(prev => ({
        ...prev,
        snsType: selected.value,
        utmSource: selected.utmSource
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !link) return

    setIsLoading(true)

    try {
      // 実際はAPIに保存リクエストを送信
      console.log('UTMリンクを更新:', { ...formData, generatedUrl })
      alert('UTMリンクを更新しました！ (モック)')
      router.push('/utm-links')
    } catch (error) {
      console.error('Failed to update UTM link:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyUrl = () => {
    if (generatedUrl) {
      navigator.clipboard.writeText(generatedUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!link) {
    return (
      <MasterPage>
        <PageContent>
          <LoadingSpinner message="UTMリンク情報を読み込み中..." />
        </PageContent>
      </MasterPage>
    )
  }

  return (
    <MasterPage>
      <PageContent className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <FormPageHeader backHref="/utm-links" />
          <div className="flex gap-3">
            <Link href="/utm-links">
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
            title="UTMリンク情報"
            description="UTMパラメータ付きリンクを編集します"
          >
            <FormSelectField
              label="SNS"
              name="snsType"
              required
              value={formData.snsType}
              onChange={(e) => handleSnsTypeChange(e.target.value)}
              error={errors.snsType}
              options={[
                { value: '', label: 'SNSを選択' },
                ...snsTypes.map(sns => ({ value: sns.value, label: sns.value }))
              ]}
            />

            <FormInputField
              label="キャンペーン名"
              name="campaignName"
              required
              value={formData.campaignName}
              onChange={handleInputChange}
              placeholder="春の体験レッスンキャンペーン"
              error={errors.campaignName}
            />

            <FormInputField
              label="ベースURL"
              name="baseUrl"
              type="url"
              required
              value={formData.baseUrl}
              onChange={handleInputChange}
              placeholder="https://example.com/reservation"
              error={errors.baseUrl}
            />

            <div className="border-t pt-6">
              <div className="text-lg font-medium text-gray-900 mb-4">UTMパラメータ</div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <FormInputField
                      label="utm_source（参照元）"
                      name="utmSource"
                      required
                      value={formData.utmSource}
                      onChange={handleInputChange}
                      placeholder="instagram"
                      disabled
                      error={errors.utmSource}
                    />
                    <p className="mt-1 text-xs text-gray-500">SNS選択時に自動設定されます</p>
                  </div>

                  <FormSelectField
                    label="utm_medium（メディア）"
                    name="utmMedium"
                    required
                    value={formData.utmMedium}
                    onChange={handleSelectChange}
                    options={mediumTypes.map(medium => ({
                      value: medium.value,
                      label: medium.label
                    }))}
                  />
                </div>

                <div>
                  <FormInputField
                    label="utm_campaign（キャンペーンID）"
                    name="utmCampaign"
                    required
                    value={formData.utmCampaign}
                    onChange={handleInputChange}
                    placeholder="spring_trial"
                    error={errors.utmCampaign}
                  />
                  <p className="mt-1 text-xs text-gray-500">英数字とアンダースコアを推奨</p>
                </div>

                <FormInputField
                  label="utm_content（コンテンツ）"
                  name="utmContent"
                  value={formData.utmContent}
                  onChange={handleInputChange}
                  placeholder="story または feed_post"
                />

                <FormInputField
                  label="utm_term（キーワード）"
                  name="utmTerm"
                  value={formData.utmTerm}
                  onChange={handleInputChange}
                  placeholder="ヨガ 初心者"
                />
              </div>
            </div>

            {/* 生成されたURL */}
            {generatedUrl && (
              <div className="border-t pt-6">
                <div className="text-lg font-medium text-gray-900 mb-4">生成されたURL</div>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-2">
                      <div className="flex-1 text-sm text-gray-900 break-all font-mono">
                        {generatedUrl}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCopyUrl}
                        className="flex-shrink-0"
                      >
                        {copied ? (
                          <span className="text-xs text-green-600">コピー済み</span>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-1" />
                            コピー
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 作成・更新日時 */}
            <div className="border-t pt-6">
              <div className="text-lg font-medium text-gray-900 mb-4">履歴</div>
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <DetailField
                      label="作成日時"
                      value={link.createdAt.toLocaleString('ja-JP')}
                    />
                    <DetailField
                      label="最終更新日時"
                      value={link.updatedAt.toLocaleString('ja-JP')}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </FormArea>
        </form>
      </PageContent>
    </MasterPage>
  )
}

