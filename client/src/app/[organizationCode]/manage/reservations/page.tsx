'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterSearchList, Column } from '@/components/common/MasterSearchList';
import { ExternalLink, Sparkles, Clock, CheckCircle2, XCircle } from 'lucide-react';
import {
  useReservationControllerFindAll,
  reservationControllerFindAll,
  useReservationControllerRemove,
  getReservationControllerFindAllQueryKey,
} from '@/api/generated/reservations/reservations';
import { useCourseControllerFindAll } from '@/api/generated/courses/courses';
import { ReservationResponseDto as Reservation } from '@/api/model';
import { ReservationResponseDtoStatus } from '@/api/model/reservationResponseDtoStatus';
import { ReservationResponseDtoCustomerStatus } from '@/api/model/reservationResponseDtoCustomerStatus';
import { ReservationControllerFindAllStatus } from '@/api/model/reservationControllerFindAllStatus';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import { ReservationControllerFindAllCustomerStatus } from '@/api/model/reservationControllerFindAllCustomerStatus';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/common/DatePicker';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import Link from 'next/link';
import { formatUTCDateTimeToJST } from '@/lib/timezone-utils';

const statusLabel = (status: ReservationResponseDtoStatus) => {
  switch (status) {
    case 'NEW':
      return '新規';
    case 'COMPLETED':
      return '完了';
    case 'CANCELLED':
      return 'キャンセル（お客様都合）';
    case 'NO_SHOW':
      return 'キャンセル（無断）';
    default:
      return status;
  }
};

const statusBadgeVariant = (status: ReservationResponseDtoStatus) => {
  switch (status) {
    case 'NEW':
      return 'default';
    case 'COMPLETED':
      return 'secondary';
    case 'CANCELLED':
      return 'destructive';
    case 'NO_SHOW':
      return 'destructive';
    default:
      return 'outline';
  }
};

const getStatusIcon = (status: ReservationResponseDtoStatus) => {
  switch (status) {
    case 'NEW':
      return Sparkles;
    case 'COMPLETED':
      return CheckCircle2;
    case 'CANCELLED':
      return XCircle;
    case 'NO_SHOW':
      return XCircle;
    default:
      return Clock;
  }
};

const getStatusColorClasses = (status: ReservationResponseDtoStatus) => {
  switch (status) {
    case 'NEW':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'COMPLETED':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'CANCELLED':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'NO_SHOW':
      return 'bg-orange-100 text-orange-800 border-orange-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

const customerStatusLabel = (status?: ReservationResponseDtoCustomerStatus) => {
  switch (status) {
    case 'ENROLLED':
      return '入会';
    case 'NEW':
      return '未入会';
    case 'ON_LEAVE':
      return '休会';
    case 'WITHDRAWN':
      return '退会';
    case 'BANNED':
      return '出禁';
    default:
      return '-';
  }
};

const getCustomerStatusColorClasses = (status?: ReservationResponseDtoCustomerStatus) => {
  switch (status) {
    case 'ENROLLED':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'NEW':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'ON_LEAVE':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'WITHDRAWN':
      return 'bg-orange-100 text-orange-800 border-orange-300';
    case 'BANNED':
      return 'bg-red-100 text-red-800 border-red-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

export default function ReservationsPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const organizationCode = params.organizationCode as string;
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [query, setQuery] = useState('');
  // 予約一覧の初期表示は「新規」にする（複数選択に対応）
  // 空配列は「すべて（ステータス絞り込みなし）」扱い
  const [statuses, setStatuses] = useState<ReservationControllerFindAllStatus[]>(['NEW']);
  const [customerStatus, setCustomerStatus] = useState<
    ReservationControllerFindAllCustomerStatus | ''
  >('');
  const [courseId, setCourseId] = useState<string>('');
  const [startTimeFrom, setStartTimeFrom] = useState<Date | null>(null);
  const [startTimeTo, setStartTimeTo] = useState<Date | null>(null);
  const limit = 20;

  // コース一覧を取得
  const { data: coursesResponse } = useCourseControllerFindAll(
    organizationCode,
    {
      limit: 1000,
      storeId: selectedStoreId || '',
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );
  const courses = useMemo(() => coursesResponse?.items ?? [], [coursesResponse?.items]);

  // DateオブジェクトをISO形式に変換（日付の開始時刻と終了時刻を設定）
  const formatDateToISO = useCallback(
    (date: Date | null, isEnd: boolean = false): string | undefined => {
      if (!date) return undefined;
      // FROMの場合は00:00:00、TOの場合は23:59:59に設定
      const dateObj = new Date(date);
      if (isEnd) {
        dateObj.setHours(23, 59, 59, 999);
      } else {
        dateObj.setHours(0, 0, 0, 0);
      }
      return dateObj.toISOString();
    },
    [],
  );

  const statusOptions = useMemo(
    () => ['NEW', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as ReservationControllerFindAllStatus[],
    [],
  );

  const isMultiStatus = statuses.length > 1;
  const effectiveLimit = isMultiStatus ? page * limit : limit;

  const baseParams = useMemo(
    () => ({
      sort,
      order,
      q: query,
      storeId: selectedStoreId || '',
      sessionId: undefined,
      customerId: undefined,
      courseId: courseId || undefined,
      status: status || undefined,
      customerStatus: customerStatus || undefined,
      ...(startTimeFrom && { startTimeFrom: formatDateToISO(startTimeFrom, false) }),
      ...(startTimeTo && { startTimeTo: formatDateToISO(startTimeTo, true) }),
    }),
    [sort, order, query, selectedStoreId, courseId, startTimeFrom, startTimeTo, formatDateToISO],
  );

  // 単一（または「すべて」）のステータス絞り込みは、そのままサーバーサイドで取得
  const {
    data: singleReservationsResponse,
    isLoading: isSingleLoading,
    error: singleError,
  } = useReservationControllerFindAll(
    organizationCode,
    {
      page,
      limit,
      ...baseParams,
      status: statuses.length === 1 ? statuses[0] : undefined,
    },
    {
      query: {
        enabled: !!selectedStoreId && !isMultiStatus,
      },
    },
  );

  // 複数ステータス選択時は、ステータスごとに取得してフロントで結合・並び替え・ページングする
  const multiStatusQueries = useQueries({
    queries: statusOptions.map((statusValue) => {
      const enabled = !!selectedStoreId && isMultiStatus && statuses.includes(statusValue);
      const params = {
        page: 1,
        limit: effectiveLimit,
        ...baseParams,
        status: statusValue,
      };
      return {
        queryKey: getReservationControllerFindAllQueryKey(organizationCode, params),
        queryFn: () => reservationControllerFindAll(organizationCode, params),
        enabled,
      };
    }),
  });

  const isMultiLoading = isMultiStatus && multiStatusQueries.some((q) => q.isLoading);
  const multiError = isMultiStatus ? multiStatusQueries.find((q) => q.error)?.error : undefined;

  const combinedMulti = useMemo(() => {
    if (!isMultiStatus) return { items: [] as Reservation[], total: 0 };

    const selectedResults = multiStatusQueries
      .filter((q, idx) => statuses.includes(statusOptions[idx]))
      .map((q) => q.data)
      .filter((d): d is NonNullable<typeof d> => !!d);

    const total = selectedResults.reduce((sum, d) => sum + (d.total ?? 0), 0);
    const items = selectedResults.flatMap((d) => d.items ?? []);

    // 念のため重複排除（基本的に重複は発生しない想定）
    const uniqueById = new Map<string, Reservation>();
    items.forEach((r) => uniqueById.set(r.id, r));
    const uniqueItems = Array.from(uniqueById.values());

    // 現在の sort/order に合わせてクライアント側でも並び替え（結合後の順序を保証）
    const sortKey = sort as keyof Reservation;
    const sorted = [...uniqueItems].sort((a, b) => {
      const aValue = a[sortKey] as any;
      const bValue = b[sortKey] as any;

      let aComp: any = aValue;
      let bComp: any = bValue;

      if (
        typeof aValue === 'string' &&
        !isNaN(Date.parse(aValue)) &&
        sortKey.toLowerCase().includes('at')
      ) {
        aComp = new Date(aValue).getTime();
      }
      if (
        typeof bValue === 'string' &&
        !isNaN(Date.parse(bValue)) &&
        sortKey.toLowerCase().includes('at')
      ) {
        bComp = new Date(bValue).getTime();
      }

      if ((aComp as any) instanceof Date) aComp = (aComp as Date).getTime();
      if ((bComp as any) instanceof Date) bComp = (bComp as Date).getTime();

      if (typeof aComp === 'string') aComp = aComp.toLowerCase();
      if (typeof bComp === 'string') bComp = bComp.toLowerCase();

      if (aComp < bComp) return order === 'asc' ? -1 : 1;
      if (aComp > bComp) return order === 'asc' ? 1 : -1;
      return 0;
    });

    return { items: sorted, total };
  }, [isMultiStatus, multiStatusQueries, statuses, statusOptions, sort, order]);

  const reservations = useMemo(() => {
    if (!isMultiStatus) return singleReservationsResponse?.items ?? [];
    const start = (page - 1) * limit;
    const end = start + limit;
    return combinedMulti.items.slice(start, end);
  }, [isMultiStatus, singleReservationsResponse?.items, combinedMulti.items, page, limit]);

  const totalItems = useMemo(() => {
    if (!isMultiStatus) return singleReservationsResponse?.total ?? 0;
    return combinedMulti.total;
  }, [isMultiStatus, singleReservationsResponse?.total, combinedMulti.total]);

  const isLoading = isMultiStatus ? isMultiLoading : isSingleLoading;
  const error = (isMultiStatus ? multiError : singleError) as unknown;

  const deleteReservationMutation = useReservationControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getReservationControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const onPageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const onSortChange = useCallback((key: string, newOrder: 'asc' | 'desc') => {
    setSort(key);
    setOrder(newOrder);
    setPage(1);
  }, []);

  const onSearchChange = useCallback((newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
  }, []);

  const onClearStatusFilters = useCallback(() => {
    setStatuses([]);
    setPage(1);
  }, []);

  const onToggleStatusFilter = useCallback((statusValue: ReservationControllerFindAllStatus) => {
    setStatuses((prev) => {
      const next = prev.includes(statusValue)
        ? prev.filter((s) => s !== statusValue)
        : [...prev, statusValue];
      return next;
    });
    setPage(1);
  }, []);

  const onCustomerStatusFilterChange = useCallback(
    (newStatus: ReservationControllerFindAllCustomerStatus | '') => {
      setCustomerStatus(newStatus);
      setPage(1);
    },
    [],
  );

  const onCourseFilterChange = useCallback((newCourseId: string) => {
    setCourseId(newCourseId);
    setPage(1);
  }, []);

  const onTodayClick = useCallback(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setStartTimeFrom(today);
    setStartTimeTo(today);
    setPage(1);
  }, []);

  const onTomorrowClick = useCallback(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    setStartTimeFrom(tomorrow);
    setStartTimeTo(tomorrow);
    setPage(1);
  }, []);

  const onResetDateFilter = useCallback(() => {
    setStartTimeFrom(null);
    setStartTimeTo(null);
    setPage(1);
  }, []);

  // URLの date パラメータから日付フィルタを初期化（ダッシュボードからの遷移用）
  useEffect(() => {
    const dateFilter = searchParams.get('date');
    if (dateFilter === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      setStartTimeFrom(today);
      setStartTimeTo(today);
      setPage(1);
    } else if (dateFilter === 'tomorrow') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      setStartTimeFrom(tomorrow);
      setStartTimeTo(tomorrow);
      setPage(1);
    }
  }, [searchParams]);

  const handleRowClick = useCallback(
    (reservation: Reservation) => {
      router.push(`/${organizationCode}/manage/reservations/${reservation.id}`);
    },
    [organizationCode, router],
  );

  const columns: Column<Reservation>[] = [
    {
      header: 'ステータス',
      render: (r) => {
        const colorClasses = getStatusColorClasses(r.status);
        return (
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold ${colorClasses}`}
          >
            {statusLabel(r.status)}
          </div>
        );
      },
      csvValue: (r) => statusLabel(r.status),
      sortKey: 'status',
      className: 'w-28',
    },
    {
      header: 'メニュー名',
      accessorKey: 'courseName' as keyof Reservation,
      render: (r) => r.courseName || '-',
      csvValue: (r) => r.courseName || '-',
      sortKey: 'courseName',
      className: 'min-w-[150px]',
    },
    {
      header: '開始日時',
      render: (r) =>
        r.sessionStartAt
          ? new Date(r.sessionStartAt).toLocaleString('ja-JP', {
              year: '2-digit',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'Asia/Tokyo',
            })
          : '-',
      csvValue: (r) =>
        r.sessionStartAt
          ? new Date(r.sessionStartAt).toLocaleString('ja-JP', {
              year: '2-digit',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'Asia/Tokyo',
            })
          : '-',
      sortKey: 'sessionStartAt',
      className: 'min-w-[160px]',
    },
    {
      header: '参加人数',
      accessorKey: 'participantCount',
      render: (r) => `${r.participantCount}名`,
      csvValue: (r) => `${r.participantCount}名`,
      sortKey: 'participantCount',
      className: 'w-24',
    },
    {
      header: '入会状態',
      render: (r) => {
        const colorClasses = getCustomerStatusColorClasses(r.customerStatus);
        return (
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold ${colorClasses}`}
          >
            {customerStatusLabel(r.customerStatus)}
          </div>
        );
      },
      csvValue: (r) => customerStatusLabel(r.customerStatus),
      className: 'w-24',
    },
    {
      header: '顧客名',
      accessorKey: 'customerName' as keyof Reservation,
      render: (r) => r.customerName || '-',
      csvValue: (r) => r.customerName || '-',
      sortKey: 'customerName',
      className: 'min-w-[120px]',
    },
    {
      header: '顧客メール',
      accessorKey: 'customerEmail' as keyof Reservation,
      render: (r) => r.customerEmail || '-',
      csvValue: (r) => r.customerEmail || '-',
      sortKey: 'customerEmail',
      className: 'min-w-[180px]',
    },
    {
      header: '予約日時',
      accessorKey: 'createdAt',
      render: (r) => formatUTCDateTimeToJST(r.createdAt),
      csvValue: (r) => formatUTCDateTimeToJST(r.createdAt),
      sortKey: 'createdAt',
      className: 'w-40',
    },
    {
      header: '開く',
      render: (r) => (
        <Link
          href={`/${organizationCode}/manage/reservations/${r.id}`}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors inline-block"
        >
          <ExternalLink className="h-4 w-4 text-blue-600" />
        </Link>
      ),
      className: 'w-12 text-center',
    },
  ];

  return (
    <EmployeeLayout>
      <MasterSearchList
        itemName="予約"
        resourceName="reservations"
        data={reservations}
        isLoading={isLoading}
        error={error as Error}
        columns={columns}
        searchPlaceholder="確認コードで検索..."
        itemNameColumn="confirmationCode"
        isServerSide={true}
        totalItems={totalItems}
        currentPage={page}
        onPageChange={onPageChange}
        onSortChange={onSortChange}
        onSearchChange={onSearchChange}
        hideSearch={true}
        onRowClick={handleRowClick}
        enableEdit={false}
        customSearchBar={
          <div className="flex flex-col gap-4">
            {/* ステータス */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-gray-700">ステータス:</span>
              <Button
                variant={statuses.length === 0 ? 'outline' : 'ghost'}
                size="sm"
                onClick={onClearStatusFilters}
                className="h-8"
              >
                すべて
              </Button>
              {statusOptions.map((statusValue) => {
                const StatusIcon = getStatusIcon(statusValue);
                const isSelected = statuses.includes(statusValue);
                return (
                  <Button
                    key={statusValue}
                    variant={isSelected ? 'outline' : 'ghost'}
                    size="sm"
                    onClick={() => onToggleStatusFilter(statusValue)}
                    className={`h-8 flex items-center gap-1.5 ${
                      isSelected ? '' : 'hover:bg-gray-50'
                    }`}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    {statusLabel(statusValue)}
                  </Button>
                );
              })}
            </div>
            {/* 入会状態 */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-gray-700">入会状態:</span>
              <Button
                variant={customerStatus === '' ? 'outline' : 'ghost'}
                size="sm"
                onClick={() => onCustomerStatusFilterChange('')}
                className="h-8"
              >
                すべて
              </Button>
              {(
                [
                  'ENROLLED',
                  'NEW',
                  'ON_LEAVE',
                  'WITHDRAWN',
                  'BANNED',
                ] as ReservationControllerFindAllCustomerStatus[]
              ).map((statusValue) => {
                const isSelected = customerStatus === statusValue;
                const colorClasses = getCustomerStatusColorClasses(statusValue);
                return (
                  <Button
                    key={statusValue}
                    variant={isSelected ? 'outline' : 'ghost'}
                    size="sm"
                    onClick={() => onCustomerStatusFilterChange(statusValue)}
                    className={`h-8 flex items-center gap-1.5 ${
                      isSelected ? '' : 'hover:bg-gray-50'
                    }`}
                  >
                    {customerStatusLabel(statusValue)}
                  </Button>
                );
              })}
            </div>
            {/* メニュー */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-gray-700">メニュー:</span>
              <Button
                variant={courseId === '' ? 'outline' : 'ghost'}
                size="sm"
                onClick={() => onCourseFilterChange('')}
                className="h-8"
              >
                すべて
              </Button>
              {courses.map((course) => {
                const isSelected = courseId === course.id;
                return (
                  <Button
                    key={course.id}
                    variant={isSelected ? 'outline' : 'ghost'}
                    size="sm"
                    onClick={() => onCourseFilterChange(course.id)}
                    className={`h-8 ${isSelected ? '' : 'hover:bg-gray-50'}`}
                  >
                    {course.name}
                  </Button>
                );
              })}
            </div>
            {/* 開始日 */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-gray-700">実施日:</span>
              {(() => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const tomorrow = new Date(today);
                tomorrow.setDate(tomorrow.getDate() + 1);
                const isTodaySelected =
                  startTimeFrom &&
                  startTimeTo &&
                  startTimeFrom.getTime() === today.getTime() &&
                  startTimeTo.getTime() === today.getTime();
                const isTomorrowSelected =
                  startTimeFrom &&
                  startTimeTo &&
                  startTimeFrom.getTime() === tomorrow.getTime() &&
                  startTimeTo.getTime() === tomorrow.getTime();
                return (
                  <>
                    <Button
                      variant={isTodaySelected ? 'outline' : 'ghost'}
                      size="sm"
                      onClick={onTodayClick}
                      className={`h-8 ${isTodaySelected ? '' : 'hover:bg-gray-50'}`}
                    >
                      今日
                    </Button>
                    <Button
                      variant={isTomorrowSelected ? 'outline' : 'ghost'}
                      size="sm"
                      onClick={onTomorrowClick}
                      className={`h-8 ${isTomorrowSelected ? '' : 'hover:bg-gray-50'}`}
                    >
                      明日
                    </Button>
                  </>
                );
              })()}
              <div className="min-w-[180px] flex-shrink-0">
                <DatePicker
                  value={startTimeFrom}
                  onChange={setStartTimeFrom}
                  placeholder="FROM"
                  className="h-8 w-full"
                />
              </div>
              <span className="text-sm text-gray-500">〜</span>
              <div className="min-w-[180px] flex-shrink-0">
                <DatePicker
                  value={startTimeTo}
                  onChange={setStartTimeTo}
                  placeholder="TO"
                  className="h-8 w-full"
                />
              </div>
              <Button variant="ghost" size="sm" onClick={onResetDateFilter} className="h-8">
                リセット
              </Button>
            </div>
            {/* フリーテキスト検索 */}
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Input
                type="text"
                placeholder="予約者名・メール・電話番号で検索..."
                value={query}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10 h-10"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                🔍
              </span>
            </div>
          </div>
        }
      />
    </EmployeeLayout>
  );
}
