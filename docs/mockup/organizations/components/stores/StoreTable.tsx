'use client'

import * as React from "react"
import Link from 'next/link'
import { Edit, Trash2, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ListArea } from '@/components/common/ListArea'
import { Store } from '@/lib/store-utils'

export interface StoreTableProps {
  storeList: Store[]
  onDelete: (store: Store) => void
  onViewDetails: (store: Store) => void
  getStatusBadgeVariant: (status: string) => 'default' | 'secondary'
}

export const StoreTable: React.FC<StoreTableProps> = ({
  storeList,
  onDelete,
  onViewDetails,
  getStatusBadgeVariant,
}) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <ListArea isEmpty={storeList.length === 0} emptyMessage="該当する店舗が見つかりませんでした">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">コード</TableHead>
                <TableHead className="w-[150px]">店舗名</TableHead>
                <TableHead className="min-w-[300px]">住所</TableHead>
                <TableHead className="w-[150px]">電話番号</TableHead>
                <TableHead className="w-[120px]">ステータス</TableHead>
                <TableHead className="w-[100px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {storeList.map((store) => (
                <TableRow 
                  key={store.id}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => onViewDetails(store)}
                >
                  <TableCell>
                    <div className="text-sm text-gray-900">
                      {store.code}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-medium text-gray-900">
                      {store.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900">
                      〒{store.postalCode} {store.prefecture}{store.address}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900">{store.phone}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(store.status)}>
                      {store.status === 'active' ? '営業中' : '休業中'}
                    </Badge>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/stores/${store.id}/edit`}>
                            <Edit className="h-4 w-4 mr-2" />
                            編集
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onDelete(store)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          削除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </ListArea>
    </div>
  )
}

