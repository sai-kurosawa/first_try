'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Calendar,
  Clock,
  Users,
  Mail,
  Phone,
  Store,
  MoreVertical,
  Eye,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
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
import { getAdminPath } from '@/lib/routes';

export interface Reservation {
  id: string;
  storeId: string;
  storeName: string;
  courseId: string;
  courseName: string;
  slotId: string;
  date: string;
  startTime: string;
  endTime: string;
  customerName: string;
  customerNameKana: string;
  customerEmail: string;
  customerPhone: string;
  participantCount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: Date;
  updatedAt: Date;
  notes?: string;
}

type SortField = 'store' | 'customer' | 'status' | 'date' | null;
type SortOrder = 'asc' | 'desc';

export interface ReservationTableProps {
  reservationList: Reservation[];
  onViewDetails: (reservation: Reservation) => void;
  sortField?: SortField;
  sortOrder?: SortOrder;
  onSort?: (field: SortField) => void;
  getStatusBadgeVariant: (status: string) => 'default' | 'secondary' | 'destructive' | 'outline';
  getStatusText: (status: string) => string;
  getStatusIcon: (status: string) => React.ReactNode;
  getStoreBadgeColor: (storeId: string) => string;
}

export const ReservationTable: React.FC<ReservationTableProps> = ({
  reservationList,
  onViewDetails,
  sortField = null,
  sortOrder = 'asc',
  onSort,
  getStatusBadgeVariant,
  getStatusText,
  getStatusIcon,
  getStoreBadgeColor,
}) => {
  const params = useParams();
  const organizationCode = params.organizationCode as string;

  const getSortIcon = (field: SortField) => {
    if (!onSort) return null;
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3" />;
    }
    return sortOrder === 'asc' ? (
      <ChevronUp className="h-3 w-3" />
    ) : (
      <ChevronDown className="h-3 w-3" />
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <ListArea
        isEmpty={reservationList.length === 0}
        emptyMessage="該当する予約が見つかりませんでした"
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  {onSort ? (
                    <Button
                      variant="ghost"
                      onClick={() => onSort('store')}
                      className="flex items-center gap-1 hover:text-gray-700 h-auto p-0 font-medium text-xs uppercase tracking-wider text-gray-500"
                    >
                      店舗
                      {getSortIcon('store')}
                    </Button>
                  ) : (
                    <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                      店舗
                    </span>
                  )}
                </TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  予約情報
                </TableHead>
                <TableHead>
                  {onSort ? (
                    <Button
                      variant="ghost"
                      onClick={() => onSort('customer')}
                      className="flex items-center gap-1 hover:text-gray-700 h-auto p-0 font-medium text-xs uppercase tracking-wider text-gray-500"
                    >
                      顧客情報
                      {getSortIcon('customer')}
                    </Button>
                  ) : (
                    <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                      顧客情報
                    </span>
                  )}
                </TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  参加人数
                </TableHead>
                <TableHead>
                  {onSort ? (
                    <Button
                      variant="ghost"
                      onClick={() => onSort('status')}
                      className="flex items-center gap-1 hover:text-gray-700 h-auto p-0 font-medium text-xs uppercase tracking-wider text-gray-500"
                    >
                      ステータス
                      {getSortIcon('status')}
                    </Button>
                  ) : (
                    <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                      ステータス
                    </span>
                  )}
                </TableHead>
                <TableHead>
                  {onSort ? (
                    <Button
                      variant="ghost"
                      onClick={() => onSort('date')}
                      className="flex items-center gap-1 hover:text-gray-700 h-auto p-0 font-medium text-xs uppercase tracking-wider text-gray-500"
                    >
                      予約日時
                      {getSortIcon('date')}
                    </Button>
                  ) : (
                    <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                      予約日時
                    </span>
                  )}
                </TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservationList.map((reservation) => (
                <TableRow
                  key={reservation.id}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => onViewDetails(reservation)}
                >
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <Badge
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStoreBadgeColor(reservation.storeId)}`}
                    >
                      <Store className="h-3 w-3 mr-1" />
                      {reservation.storeName}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {reservation.courseName}
                      </div>
                      <div className="text-sm text-gray-500">予約ID: {reservation.id}</div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-top">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {reservation.customerName}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center">
                        <Mail className="h-3 w-3 mr-1" />
                        {reservation.customerEmail}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center">
                        <Phone className="h-3 w-3 mr-1" />
                        {reservation.customerPhone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <div className="flex items-center text-sm text-gray-900">
                      <Users className="h-4 w-4 mr-1" />
                      {reservation.participantCount}名
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <Badge variant={getStatusBadgeVariant(reservation.status)}>
                      {getStatusIcon(reservation.status)}
                      {getStatusText(reservation.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-4 align-middle">
                    <div className="text-sm">
                      <div className="flex items-center text-gray-900">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(reservation.date).toLocaleDateString('ja-JP')}
                      </div>
                      <div className="flex items-center text-gray-500">
                        <Clock className="h-4 w-4 mr-1" />
                        {reservation.startTime} - {reservation.endTime}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell
                    className="whitespace-nowrap text-right py-4 align-middle"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">メニューを開く</span>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link
                            href={`${getAdminPath(organizationCode)}/reservations/${reservation.id}/edit`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            詳細表示
                          </Link>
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
