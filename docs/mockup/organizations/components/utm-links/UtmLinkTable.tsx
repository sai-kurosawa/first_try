'use client'

import * as React from "react"
import Link from "next/link"
import { Copy, ExternalLink, MoreVertical, Edit, Trash2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export interface UtmLink {
  id: string
  storeId: string
  storeName: string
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

export interface UtmLinkTableProps {
  links: UtmLink[]
  copiedId: string | null
  onCopyUrl: (url: string, id: string) => void
  onDelete?: (link: UtmLink) => void
}

export const UtmLinkTable: React.FC<UtmLinkTableProps> = ({
  links,
  copiedId,
  onCopyUrl,
  onDelete,
}) => {
  const getSnsBadgeColor = (snsType: string) => {
    switch (snsType.toLowerCase()) {
      case 'instagram':
        return 'bg-pink-100 text-pink-800'
      case 'facebook':
        return 'bg-blue-100 text-blue-800'
      case 'twitter':
        return 'bg-sky-100 text-sky-800'
      case 'line':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                店舗
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                SNS
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                キャンペーン名
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                発行URL
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                作成日
              </TableHead>
              <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {links.map((link) => (
              <TableRow key={link.id} className="hover:bg-gray-50">
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <Badge className="bg-blue-100 text-blue-800">
                    {link.storeName}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <Badge className={getSnsBadgeColor(link.snsType)}>
                    {link.snsType}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {link.campaignName}
                    </div>
                    <div className="text-xs text-gray-500">
                      utm_campaign: {link.utmCampaign}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-4 py-4 align-middle">
                  <div className="flex items-center space-x-1">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {link.generatedUrl}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onCopyUrl(link.generatedUrl, link.id)}
                      className="flex-shrink-0 h-8 w-8 p-0"
                    >
                      {copiedId === link.id ? (
                        <span className="text-xs text-green-600">コピー済</span>
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <a
                      href={link.generatedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0"
                    >
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 align-middle text-sm text-gray-900">
                  {link.createdAt.toLocaleDateString('ja-JP')}
                </TableCell>
                <TableCell className="whitespace-nowrap text-right py-4 align-middle">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">メニューを開く</span>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/utm-links/${link.id}/edit`}>
                          <Edit className="h-4 w-4 mr-2" />
                          編集
                        </Link>
                      </DropdownMenuItem>
                      {onDelete && (
                        <DropdownMenuItem 
                          onClick={() => onDelete(link)}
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

