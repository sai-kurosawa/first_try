'use client'

import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { PermissionTable } from '@/components/permissions/PermissionTable'
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog'
import MasterPage from '@/components/layout/MasterPage'
import PermissionGuard from '@/components/PermissionGuard'
import { RolePermission, mockRolePermissions } from '@/lib/types'

export default function PermissionsPage() {
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // 古いデータ構造をクリアして新しいデータを設定
      localStorage.removeItem('rolePermissions')
      setRolePermissions(mockRolePermissions)
      localStorage.setItem('rolePermissions', JSON.stringify(mockRolePermissions))
    }
  }, [])

  const savePermissions = (updatedPermissions: RolePermission[]) => {
    setRolePermissions(updatedPermissions)
    localStorage.setItem('rolePermissions', JSON.stringify(updatedPermissions))
  }

  const handleDeleteRole = (roleId: string) => {
    setRoleToDelete(roleId)
    setShowDeleteConfirm(true)
  }

  const confirmDeleteRole = () => {
    if (roleToDelete) {
      const updated = rolePermissions.filter(role => role.id !== roleToDelete)
      savePermissions(updated)
      setShowDeleteConfirm(false)
      setRoleToDelete(null)
    }
  }

  return (
    <PermissionGuard requiredPermission="admin">
      <MasterPage>
        <PageContent>
          <PageHeader 
            title="権限管理"
            actionLabel="追加"
            actionHref="/permissions/new"
          />

          {/* 役職別権限一覧 */}
          <PermissionTable
            rolePermissions={rolePermissions}
            onDelete={handleDeleteRole}
          />

          {/* 削除確認ダイアログ */}
          <DeleteConfirmDialog
            open={showDeleteConfirm}
            onOpenChange={setShowDeleteConfirm}
            title="削除"
            description="削除してもよろしいですか？この操作は取り消すことができません。"
            onConfirm={confirmDeleteRole}
            confirmLabel="削除する"
          />
        </PageContent>
      </MasterPage>
    </PermissionGuard>
  )
}
