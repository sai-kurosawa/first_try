'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { StaffForm } from '@/components/staff/StaffForm'
import MasterPage from '@/components/layout/MasterPage'
import { updateStaff, getStaffData } from '@/lib/staff-utils'
import { Staff, StaffFormData } from '@/lib/types'

export default function EditStaffPage() {
  const router = useRouter()
  const params = useParams()
  const staffId = params.id as string

  const [staff, setStaff] = useState<Staff | null>(null)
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
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const staffData = getStaffData()
      const foundStaff = staffData.find(s => s.id === staffId)
      
      if (foundStaff) {
        setStaff(foundStaff)
        setFormData({
          code: foundStaff.code || '',
          name: foundStaff.name,
          nameKana: foundStaff.nameKana || '',
          email: foundStaff.email,
          phone: foundStaff.phone || '',
          position: foundStaff.position || '',
          storeName: foundStaff.storeName || '',
          role: foundStaff.role,
          isActive: foundStaff.isActive,
        })
        setIsLoading(false)
      } else {
        router.push('/staff')
      }
    }
  }, [staffId, router])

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
    
    if (!validateForm() || !staff) return

    setIsSaving(true)

    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      const updatedStaff = updateStaff(staffId, {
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

      if (updatedStaff) {
        router.push('/staff')
      }
    } catch (error) {
      console.error('Failed to update staff:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    if (staff) {
      setFormData({
        code: staff.code || '',
        name: staff.name,
        nameKana: staff.nameKana || '',
        email: staff.email,
        phone: staff.phone || '',
        position: staff.position || '',
        storeName: staff.storeName || '',
        role: staff.role,
        isActive: staff.isActive,
      })
      setErrors({})
    }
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

  if (isLoading || !staff) {
    return <LoadingSpinner />
  }

  return (
    <MasterPage>
      <div className="space-y-6 max-w-4xl mx-auto">
        <FormPageHeader
          title="スタッフ編集"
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
