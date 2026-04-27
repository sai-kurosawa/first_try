'use client'

import * as React from "react"
import Link from "next/link"
import { Mail, Edit, Trash2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export interface EmailTemplate {
  id: string
  name: string
  subject: string
  category: 'welcome' | 'feedback' | 'reminder' | 'campaign'
  content: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface EmailTemplateTableProps {
  templates: EmailTemplate[]
  onPreview: (template: EmailTemplate) => void
  onToggleActive: (id: string) => void
  onDelete: (template: EmailTemplate) => void
}

export const EmailTemplateTable: React.FC<EmailTemplateTableProps> = ({
  templates,
  onPreview,
  onToggleActive,
  onDelete,
}) => {
  const getCategoryBadge = (category: EmailTemplate['category']) => {
    switch (category) {
      case 'welcome':
        return <Badge className="bg-blue-100 text-blue-800">ウェルカム</Badge>
      case 'feedback':
        return <Badge className="bg-green-100 text-green-800">フィードバック</Badge>
      case 'reminder':
        return <Badge className="bg-orange-100 text-orange-800">リマインダー</Badge>
      case 'campaign':
        return <Badge className="bg-purple-100 text-purple-800">キャンペーン</Badge>
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                テンプレート名
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                カテゴリ
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                件名
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                ステータス
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                更新日
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {templates.map((template) => (
              <TableRow key={template.id} className="hover:bg-gray-50">
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 text-gray-400 mr-2" />
                    <div className="text-sm font-medium text-gray-900">
                      {template.name}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  {getCategoryBadge(template.category)}
                </TableCell>
                <TableCell className="py-4 align-middle">
                  <div className="text-sm text-gray-900 max-w-md truncate">
                    {template.subject}
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onToggleActive(template.id)}
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      template.isActive
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    {template.isActive ? '有効' : '無効'}
                  </Button>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle text-sm text-gray-900">
                  {template.updatedAt.toLocaleDateString('ja-JP')}
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onPreview(template)}
                    >
                      プレビュー
                    </Button>
                    <Link href={`/email-templates/${template.id}/edit`}>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(template)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

