'use client'

import { useState } from 'react'
import { Save, Building2, Mail, Phone, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { FormArea } from '@/components/common/FormArea'
import { FormInputField, FormTextareaField } from '@/components/common/FormField'
import MasterPage from '@/components/layout/MasterPage'

export default function SettingsPage() {
  const [formData, setFormData] = useState({
    organizationName: 'サンプル美容院',
    email: 'info@sample-beauty.com',
    phone: '03-1234-5678',
    address: '東京都渋谷区道玄坂1-2-3'
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = () => {
    // 実際はAPIに保存リクエストを送信
    alert('事業者設定を保存しました！ (モック)')
  }

  return (
    <MasterPage>
      <PageContent>
        <div className="max-w-4xl mx-auto space-y-6">
          <PageHeader title="事業者設定" />

          <FormArea title="基本情報">
            <div className="space-y-4">
              <div className="flex items-center">
                <Building2 className="h-5 w-5 text-gray-400 mr-3" />
                <FormInputField
                  label="事業者名"
                  name="organizationName"
                  type="text"
                  value={formData.organizationName}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-gray-400 mr-3" />
                <FormInputField
                  label="メールアドレス"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="flex items-center">
                <Phone className="h-5 w-5 text-gray-400 mr-3" />
                <FormInputField
                  label="電話番号"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="flex items-start">
                <MapPin className="h-5 w-5 text-gray-400 mr-3 mt-2" />
                <FormTextareaField
                  label="住所"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>
            </div>
          </FormArea>

          {/* 保存ボタン */}
          <div className="flex justify-end">
            <Button onClick={handleSubmit} className="flex items-center">
              <Save className="h-4 w-4 mr-2" />
              保存
            </Button>
          </div>
        </div>
      </PageContent>
    </MasterPage>
  )
}
