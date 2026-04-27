'use client'

import * as React from "react"
import Link from 'next/link'
import { Edit, Trash2, MapPin, Phone, Clock, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ListArea } from '@/components/common/ListArea'
import { Store } from '@/lib/store-utils'

export interface StoreCardListProps {
  stores: Store[]
  onDelete: (store: Store) => void
}

export const StoreCardList: React.FC<StoreCardListProps> = ({
  stores,
  onDelete,
}) => {
  return (
    <ListArea isEmpty={stores.length === 0} emptyMessage="該当する店舗が見つかりませんでした">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stores.map((store) => (
          <div key={store.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-xs text-gray-500 mb-1">コード: {store.code}</div>
                  <h3 className="text-lg font-medium text-gray-900">{store.name}</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={store.status === 'active' ? 'default' : 'secondary'}>
                    {store.status === 'active' ? '営業中' : '休業中'}
                  </Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/stores/${store.id}/edit`} className="flex items-center">
                          <Edit className="h-4 w-4 mr-2" />
                          編集
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onDelete(store)}
                        className="text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        削除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start">
                  <MapPin className="h-4 w-4 text-gray-400 mt-0.5 mr-2" />
                  <p className="text-sm text-gray-600">〒{store.postalCode} {store.prefecture}{store.address}</p>
                </div>
                
                <div className="flex items-center">
                  <Phone className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-sm text-gray-600">{store.phone}</p>
                </div>
                
                <div className="flex items-start">
                  <Clock className="h-4 w-4 text-gray-400 mt-0.5 mr-2" />
                  <div className="text-sm text-gray-600">
                    <div>平日: {store.hours.monday}</div>
                    {store.hours.saturday !== store.hours.monday && (
                      <div>土日: {store.hours.saturday}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ListArea>
  )
}

