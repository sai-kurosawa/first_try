'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Save, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { PageContent } from '@/components/common/PageContent'
import { FormArea } from '@/components/common/FormArea'
import { FormInputField } from '@/components/common/FormField'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import MasterPage from '@/components/layout/MasterPage'
import { RolePermission, mockRolePermissions, PermissionLevel } from '@/lib/types'

export default function EditPermissionPage() {
  const router = useRouter()
  const params = useParams()
  const roleId = params.id as string

  const [role, setRole] = useState<RolePermission | null>(null)
  const [formData, setFormData] = useState({
    code: '',
    position: '',
    staffManagement: 'view' as PermissionLevel,
    storeManagement: 'view' as PermissionLevel,
    reservationManagement: 'view' as PermissionLevel,
    lessonManagement: 'view' as PermissionLevel,
  })
  const [errors, setErrors] = useState<{ position?: string }>({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // クライアントサイドでのみ実行
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('rolePermissions')
      const rolePermissions = stored ? JSON.parse(stored) : mockRolePermissions
      const foundRole = rolePermissions.find((r: RolePermission) => r.id === roleId)
      
      if (foundRole) {
        setRole(foundRole)
        setFormData({
          code: foundRole.code || '',
          position: foundRole.position,
          staffManagement: foundRole.permissions.staffManagement,
          storeManagement: foundRole.permissions.storeManagement,
          reservationManagement: foundRole.permissions.reservationManagement,
          lessonManagement: foundRole.permissions.lessonManagement,
        })
      } else {
        router.push('/permissions')
      }
    }
  }, [roleId, router])

  const validateForm = (): boolean => {
    const newErrors: { position?: string } = {}

    if (!formData.position.trim()) {
      newErrors.position = '役職名は必須です'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !role) return

    setIsLoading(true)

    try {
      const stored = localStorage.getItem('rolePermissions')
      const rolePermissions = stored ? JSON.parse(stored) : mockRolePermissions
      
      const updated = rolePermissions.map((r: RolePermission) => 
        r.id === roleId 
          ? {
              ...r,
              code: formData.code.trim() || undefined,
              position: formData.position,
              permissions: {
                staffManagement: formData.staffManagement,
                storeManagement: formData.storeManagement,
                reservationManagement: formData.reservationManagement,
                lessonManagement: formData.lessonManagement,
              }
            }
          : r
      )
      
      localStorage.setItem('rolePermissions', JSON.stringify(updated))
      router.push('/permissions')
    } catch (error) {
      console.error('Failed to update role:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // エラーをクリア
    if (errors.position && field === 'position') {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors.position
        return newErrors
      })
    }
  }

  const permissionOptions: { value: PermissionLevel; label: string }[] = [
    { value: 'view', label: '×（不可）' },
    { value: 'edit', label: '◯（可能）' },
  ]

  const permissionCategories = [
    { key: 'staffManagement', label: 'スタッフ管理' },
    { key: 'storeManagement', label: '店舗管理' },
    { key: 'reservationManagement', label: '予約管理' },
    { key: 'lessonManagement', label: 'レッスン管理' },
  ]

  if (!role) {
    return (
      <MasterPage>
        <PageContent>
          <LoadingSpinner message="権限情報を読み込み中..." />
        </PageContent>
      </MasterPage>
    )
  }

  return (
    <MasterPage>
      <PageContent>
        <FormPageHeader 
          title="権限情報"
          backHref="/permissions"
        />

        <div className="max-w-2xl mx-auto">
          <FormArea
            title="権限情報"
            description="役職別の権限設定を編集してください"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <FormInputField
                label="コード"
                name="code"
                value={formData.code}
                onChange={(e) => handleInputChange('code', e.target.value)}
                placeholder="R001"
              />

              <FormInputField
                label="役職名"
                name="position"
                required
                value={formData.position}
                onChange={(e) => handleInputChange('position', e.target.value)}
                placeholder="役職名を入力"
                error={errors.position}
              />

              <div className="space-y-4">
                <div className="text-lg font-medium text-gray-900">権限設定</div>
                
                {permissionCategories.map((category) => (
                  <div key={category.key} className="border border-gray-200 rounded-lg p-4">
                    <p className="block text-sm font-medium text-gray-700 mb-3">
                      {category.label}
                    </p>
                    <div className="flex space-x-4">
                      {permissionOptions.map((option) => (
                        <label
                          key={option.value}
                          className={`flex-1 flex items-center justify-center p-3 rounded border-2 cursor-pointer transition-all ${
                            formData[category.key as keyof typeof formData] === option.value
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name={category.key}
                            value={option.value}
                            checked={formData[category.key as keyof typeof formData] === option.value}
                            onChange={(e) => handleInputChange(category.key, e.target.value)}
                            className="sr-only"
                          />
                          <span className={`text-sm font-medium ${
                            formData[category.key as keyof typeof formData] === option.value
                              ? 'text-blue-700'
                              : 'text-gray-700'
                          }`}>
                            {option.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <Button type="button" variant="outline" onClick={() => router.push('/permissions')}>
                  <X className="h-4 w-4 mr-2" />
                  キャンセル
                </Button>
                <Button type="submit" disabled={isLoading}>
                  <Save className="h-4 w-4 mr-2" />
                  {isLoading ? '保存中...' : '保存'}
                </Button>
              </div>
            </form>
          </FormArea>
        </div>
      </PageContent>
    </MasterPage>
  )
}

