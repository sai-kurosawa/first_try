'use client';

import { useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import {
  MasterSearchList,
  Column,
  DetailSectionConfig,
} from '@/components/common/MasterSearchList';
import {
  useSessionControllerFindAll,
  useSessionControllerRemove,
  getSessionControllerFindAllQueryKey,
} from '@/api/generated/sessions/sessions';
import { useCourseControllerFindAll } from '@/api/generated/courses/courses';
import { SessionResponseDto as Session } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { Select } from '@/components/ui/select';
import { DatePicker } from '@/components/common/DatePicker';
import { formatUTCDateTimeToJST } from '@/lib/timezone-utils';

export default function SessionsPage() {
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>('startAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [query, setQuery] = useState('');
  const [courseId, setCourseId] = useState<string>('');
  const [startTimeFrom, setStartTimeFrom] = useState<Date | null>(null);
  const [startTimeTo, setStartTimeTo] = useState<Date | null>(null);
  const limit = 20;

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

  // DateオブジェクトをISO形式の日時文字列に変換（日付の開始時刻と終了時刻を設定）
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

  const {
    data: sessionsResponse,
    isLoading,
    error,
  } = useSessionControllerFindAll(
    organizationCode,
    {
      page,
      limit,
      sort,
      order,
      q: query,
      courseId: courseId || undefined,
      storeId: selectedStoreId || '',
      startTimeFrom: formatDateToISO(startTimeFrom, false),
      startTimeTo: formatDateToISO(startTimeTo, true),
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );

  const sessions = sessionsResponse?.items ?? [];
  const totalItems = sessionsResponse?.total ?? 0;

  const deleteSessionMutation = useSessionControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindAllQueryKey(organizationCode),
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

  const onCourseChange = useCallback((newCourseId: string) => {
    setCourseId(newCourseId);
    setPage(1);
  }, []);

  const columns: Column<Session>[] = [
    {
      header: 'メニュー名',
      accessorKey: 'courseName' as keyof Session,
      render: (s) => s.courseName || '-',
      csvValue: (s) => s.courseName || '-',
      sortKey: 'courseName',
      className: 'min-w-[160px]',
    },
    {
      header: '開始',
      render: (s) => formatUTCDateTimeToJST(s.startAt),
      csvValue: (s) => formatUTCDateTimeToJST(s.startAt),
      sortKey: 'startAt',
      className: 'min-w-[180px]',
    },
    {
      header: '終了',
      render: (s) => formatUTCDateTimeToJST(s.endAt),
      csvValue: (s) => formatUTCDateTimeToJST(s.endAt),
      sortKey: 'endAt',
      className: 'min-w-[180px]',
    },
    {
      header: 'ステータス',
      accessorKey: 'isActive',
      csvValue: (s) => (s.isActive ? '有効' : 'キャンセル'),
      className: 'w-24',
    },
  ];

  const courseOptions = useMemo(
    () =>
      courses.map((c) => ({
        value: c.id,
        label: c.name || c.id,
      })),
    [courses],
  );

  return (
    <EmployeeLayout>
      <MasterSearchList
        itemName="クラス枠"
        resourceName="sessions"
        data={sessions}
        isLoading={isLoading}
        error={error as Error}
        onDelete={async (session) => {
          await deleteSessionMutation.mutateAsync({ organizationCode, id: session.id });
        }}
        columns={columns}
        searchPlaceholder="日時などで検索..."
        itemNameColumn="id"
        isServerSide={true}
        totalItems={totalItems}
        currentPage={page}
        onPageChange={onPageChange}
        onSortChange={onSortChange}
        onSearchChange={onSearchChange}
        hideSearch={true}
        customSearchBar={
          <div className="flex items-center gap-4 flex-wrap">
            <Select
              id="course-filter"
              value={courseId}
              onChange={(e) => onCourseChange(e.target.value)}
              className="w-[200px]"
            >
              <option value="">すべてのメニュー</option>
              {courseOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <div className="flex items-center gap-2">
              <div className="w-[200px]">
                <DatePicker
                  value={startTimeFrom}
                  onChange={(date) => {
                    setStartTimeFrom(date);
                    setPage(1);
                  }}
                  placeholder="開始日（から）"
                />
              </div>
              <span className="text-gray-500">〜</span>
              <div className="w-[200px]">
                <DatePicker
                  value={startTimeTo}
                  onChange={(date) => {
                    setStartTimeTo(date);
                    setPage(1);
                  }}
                  placeholder="開始日（まで）"
                />
              </div>
            </div>
          </div>
        }
      />
    </EmployeeLayout>
  );
}
