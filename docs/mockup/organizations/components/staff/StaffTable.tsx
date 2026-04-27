'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Edit, Trash2, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ListArea } from '@/components/common/ListArea';
import { Staff } from '@/lib/types';

export interface StaffTableProps {
  staffList: Staff[];
  onDelete: (staff: Staff) => void;
  getRoleBadgeVariant: (role: string) => 'default' | 'secondary';
  getStatusBadgeVariant: (isActive: boolean) => 'default' | 'secondary';
}

export const StaffTable: React.FC<StaffTableProps> = ({
  staffList,
  onDelete,
  getRoleBadgeVariant,
  getStatusBadgeVariant,
}) => {

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <ListArea
        isEmpty={staffList.length === 0}
        emptyMessage="該当するスタッフが見つかりませんでした"
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>コード</TableHead>
                <TableHead>名前</TableHead>
                <TableHead>役職</TableHead>
                <TableHead>所属店舗</TableHead>
                <TableHead>権限</TableHead>
                <TableHead>ステータス</TableHead>
                <TableHead>登録日</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staffList.map((staff) => (
                <TableRow key={staff.id}>
                  <TableCell>
                    <div className="text-sm text-gray-900">{staff.code || '-'}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-medium text-gray-900">{staff.name}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900">{staff.position || '-'}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900">
                      {staff.storeName ? (
                        <div className="flex flex-wrap gap-1">
                          {staff.storeName
                            .split(',')
                            .filter((s) => s.trim())
                            .map((store, index) => (
                              <Badge
                                key={index}
                                variant="secondary"
                                className="bg-blue-100 text-blue-800 hover:bg-blue-100"
                              >
                                {store.trim()}
                              </Badge>
                            ))}
                        </div>
                      ) : (
                        '-'
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getRoleBadgeVariant(staff.role)}>
                      {staff.role === 'admin' ? '管理者' : '一般'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(staff.isActive)}>
                      {staff.isActive ? 'アクティブ' : '非アクティブ'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900">
                      {staff.createdAt.toLocaleDateString('ja-JP')}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/staff/${staff.id}/edit`}>
                            <Edit className="h-4 w-4 mr-2" />
                            編集
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(staff)} className="text-red-600">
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
  );
};
