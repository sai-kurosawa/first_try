'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { StoreForm, StoreFormData } from '@/components/stores/StoreForm'
import MasterPage from '@/components/layout/MasterPage'

export default function NewStorePage() {
  const router = useRouter()
  const [formData, setFormData] = useState<StoreFormData>({
    code: '',
    name: '',
    postalCode: '',
    prefecture: '',
    address: '',
    phone: '',
    hours: {
      monday: '',
      tuesday: '',
      wednesday: '',
      thursday: '',
      friday: '',
      saturday: '',
      sunday: '',
      holiday: ''
    },
    status: 'active',
  })
  const [errors, setErrors] = useState<Partial<StoreFormData>>({})
  const [isSaving, setIsSaving] = useState(false)

  const validateForm = (): boolean => {
    const newErrors: Partial<StoreFormData> = {}

    if (!formData.code.trim()) {
      newErrors.code = 'コードは必須です'
    }

    if (!formData.name.trim()) {
      newErrors.name = '店舗名は必須です'
    }

    if (!formData.prefecture) {
      newErrors.prefecture = '都道府県は必須です'
    }

    if (!formData.address.trim()) {
      newErrors.address = '住所は必須です'
    }

    if (!formData.phone.trim()) {
      newErrors.phone = '電話番号は必須です'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }))
    }
  }

  const handleHoursChange = (day: keyof StoreFormData['hours'], value: string) => {
    setFormData(prev => ({
      ...prev,
      hours: { ...prev.hours, [day]: value }
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSaving(true)
    await new Promise(resolve => setTimeout(resolve, 500))
    console.log('新しい店舗を作成:', formData)
    setIsSaving(false)
    alert('店舗を作成しました！ (モック)')
    router.push('/stores')
  }

  const handleReset = () => {
    setFormData({
      code: '',
      name: '',
      postalCode: '',
      prefecture: '',
      address: '',
      phone: '',
      hours: {
        monday: '',
        tuesday: '',
        wednesday: '',
        thursday: '',
        friday: '',
        saturday: '',
        sunday: '',
        holiday: ''
      },
      status: 'active',
    })
    setErrors({})
  }

  const handleCancel = () => {
    router.push('/stores')
  }

  return (
    <MasterPage>
      <div className="space-y-6 max-w-4xl mx-auto">
        <FormPageHeader
          title="店舗追加"
          backHref="/stores"
        />

        <StoreForm
          formData={formData}
          errors={errors}
          onChange={handleChange}
          onHoursChange={handleHoursChange}
          onSubmit={handleSubmit}
          onReset={handleReset}
          onCancel={handleCancel}
          isLoading={isSaving}
        />
      </div>
    </MasterPage>
  )
}
