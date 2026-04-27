'use client'

import * as React from "react"
import Link from "next/link"
import { Edit2, Trash2, MoreVertical } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { PermissionLevel } from "@/lib/types"

export interface RolePermission {
  id: string
  code?: string
  position: string
  permissions: {
    staffManagement: PermissionLevel
    storeManagement: PermissionLevel
    reservationManagement: PermissionLevel
    lessonManagement: PermissionLevel
  }
  description?: string
}

export interface PermissionTableProps {
  rolePermissions: RolePermission[]
  onDelete: (roleId: string) => void
}

export const PermissionTable: React.FC<PermissionTableProps> = ({
  rolePermissions,
  onDelete,
}) => {
  const getPermissionDisplay = (level: PermissionLevel) => {
    switch (level) {
      case 'admin':
        return <p className="text-green-600 font-bold">◯</p>
      case 'edit':
        return <p className="text-green-600 font-bold">◯</p>
      case 'view':
        return <p className="text-red-600 font-bold">×</p>
      default:
        return <p className="text-red-600 font-bold">×</p>
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                コード
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                役職名
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider text-center">
                スタッフ管理
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider text-center">
                店舗管理
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider text-center">
                予約管理
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider text-center">
                メニュー管理
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rolePermissions.map((role) => (
              <TableRow key={role.id} className="hover:bg-gray-50">
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <p className="text-sm text-gray-900">
                    {role.code || '-'}
                  </p>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <p className="text-sm font-medium text-gray-900">
                    {role.position}
                  </p>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle text-center">
                  {getPermissionDisplay(role.permissions.staffManagement)}
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle text-center">
                  {getPermissionDisplay(role.permissions.storeManagement)}
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle text-center">
                  {getPermissionDisplay(role.permissions.reservationManagement)}
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle text-center">
                  {getPermissionDisplay(role.permissions.lessonManagement)}
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/permissions/${role.id}/edit`}>
                          <Edit2 className="h-4 w-4 mr-2" />
                          編集
                        </Link>
                      </DropdownMenuItem>
                      {rolePermissions.length > 1 && (
                        <DropdownMenuItem 
                          onClick={() => onDelete(role.id)}
                          className="text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          削除
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

