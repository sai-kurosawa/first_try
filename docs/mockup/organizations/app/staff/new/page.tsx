'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { StaffForm } from '@/components/staff/StaffForm'
import MasterPage from '@/components/layout/MasterPage'
import { addStaff } from '@/lib/staff-utils'
import { StaffFormData } from '@/lib/types'

export default function NewStaffPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<StaffFormData>({
    code: '',
    name: '',
    nameKana: '',
    email: '',
    phone: '',
    position: '',
    storeName: '',
    role: 'staff',
    isActive: true
  })
  const [errors, setErrors] = useState<Partial<StaffFormData>>({})
  const [isSaving, setIsSaving] = useState(false)

  const validateForm = (): boolean => {
    const newErrors: Partial<StaffFormData> = {}

    if (!formData.name.trim()) {
      newErrors.name = '名前は必須です'
    }

    if (!formData.nameKana.trim()) {
      newErrors.nameKana = 'フリガナは必須です'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'メールアドレスは必須です'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = '正しいメールアドレスを入力してください'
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSaving(true)

    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      addStaff({
        code: formData.code,
        name: formData.name,
        nameKana: formData.nameKana,
        email: formData.email,
        phone: formData.phone,
        position: formData.position,
        storeName: formData.storeName,
        role: formData.role,
        isActive: formData.isActive,
      })

      router.push('/staff')
    } catch (error) {
      console.error('Failed to create staff:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    setFormData({
      code: '',
      name: '',
      nameKana: '',
      email: '',
      phone: '',
      position: '',
      storeName: '',
      role: 'staff',
      isActive: true
    })
    setErrors({})
  }

  const handleCancel = () => {
    router.push('/staff')
  }

  const handleStoreChange = (stores: string[]) => {
    setFormData(prev => ({ ...prev, storeName: stores.join(',') }))
  }

  const handleStatusChange = (checked: boolean) => {
    setFormData(prev => ({ ...prev, isActive: checked }))
  }

  return (
    <MasterPage>
      <div className="space-y-6 max-w-4xl mx-auto">
        <FormPageHeader
          title="スタッフ追加"
          backHref="/staff"
        />

        <StaffForm
          formData={formData}
          errors={errors}
          onChange={handleChange}
          onStoreChange={handleStoreChange}
          onStatusChange={handleStatusChange}
          onSubmit={handleSubmit}
          onReset={handleReset}
          onCancel={handleCancel}
          isLoading={isSaving}
        />
      </div>
    </MasterPage>
  )
}
