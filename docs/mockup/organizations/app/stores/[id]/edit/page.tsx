'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { StoreForm, StoreFormData } from '@/components/stores/StoreForm'
import MasterPage from '@/components/layout/MasterPage'

interface Store {
  id: number
  code: string
  name: string
  postalCode: string
  prefecture: string
  address: string
  phone: string
  hours: StoreFormData['hours']
  status: 'active' | 'inactive'
}

export default function EditStorePage() {
  const router = useRouter()
  const params = useParams()
  const storeId = parseInt(params.id as string)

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
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const mockStores: Store[] = [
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

    const store = mockStores.find(s => s.id === storeId)
    if (store) {
      setFormData({
        code: store.code,
        name: store.name,
        postalCode: store.postalCode,
        prefecture: store.prefecture,
        address: store.address,
        phone: store.phone,
        hours: store.hours,
        status: store.status,
      })
      setIsLoading(false)
    } else {
      router.push('/stores')
    }
  }, [storeId, router])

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
    console.log('店舗を更新:', formData)
    setIsSaving(false)
    alert('店舗を更新しました！ (モック)')
    router.push('/stores')
  }

  const handleReset = () => {
    const mockStores: Store[] = [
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
    ]
    const store = mockStores.find(s => s.id === storeId)
    if (store) {
      setFormData({
        code: store.code,
        name: store.name,
        postalCode: store.postalCode,
        prefecture: store.prefecture,
        address: store.address,
        phone: store.phone,
        hours: store.hours,
        status: store.status,
      })
      setErrors({})
    }
  }

  const handleCancel = () => {
    router.push('/stores')
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <MasterPage>
      <div className="space-y-6 max-w-4xl mx-auto">
        <FormPageHeader
          title="店舗編集"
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
