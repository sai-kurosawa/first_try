'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import {
  MasterSearchList,
  Column,
  DetailSectionConfig,
} from '@/components/common/MasterSearchList';
import {
  useScheduleControllerFindAll,
  useScheduleControllerRemove,
  getScheduleControllerFindAllQueryKey,
} from '@/api/generated/schedules/schedules';
import { useCourseControllerFindAll } from '@/api/generated/courses/courses';
import { ScheduleResponseDto as Schedule } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { formatUTCDateToJST } from '@/lib/timezone-utils';
import { WEEKDAY_JP_SHORT } from '@/lib/calendar-utils';

const formatDateTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }) : '-';

/**
 * 曜日の表示順序（月〜日、最後に祝日）
 */
const WEEKDAY_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun', 'holiday'] as const;

/**
 * 曜日配列を正しい順序でソートする（月〜日、最後に祝日）
 */
function sortWeekdays(weekdays: string[]): string[] {
  const ordered: string[] = [];
  const holidayIndex = weekdays.indexOf('holiday');

  // 通常の曜日を順序通りに追加
  for (const day of WEEKDAY_ORDER) {
    if (day !== 'holiday' && weekdays.includes(day)) {
      ordered.push(day);
    }
  }

  // 祝日を最後に追加
  if (holidayIndex !== -1) {
    ordered.push('holiday');
  }

  return ordered;
}

const formatRecurrencePattern = (pattern?: string): string => {
  if (!pattern || pattern === 'none') return '繰り返しなし';

  const [kind, days] = pattern.split(':');

  if (kind === 'daily') {
    return '毎日';
  }

  if (kind === 'weekly') {
    if (!days) return '毎週';
    const weekdays = days
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);
    const sortedWeekdays = sortWeekdays(weekdays);
    const weekdayNames = sortedWeekdays.map((d) => WEEKDAY_JP_SHORT[d] || d).join('・');
    return `毎週(${weekdayNames})`;
  }

  if (kind === 'biweekly') {
    if (!days) return '隔週';
    const weekdays = days
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);
    const sortedWeekdays = sortWeekdays(weekdays);
    const weekdayNames = sortedWeekdays.map((d) => WEEKDAY_JP_SHORT[d] || d).join('・');
    return `隔週(${weekdayNames})`;
  }

  if (kind === 'monthly') {
    return '毎月';
  }

  return pattern;
};

export default function SchedulesPage() {
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>('startTime');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [query, setQuery] = useState('');
  const [courseId, setCourseId] = useState<string>('');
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

  const {
    data: schedulesResponse,
    isLoading,
    error,
  } = useScheduleControllerFindAll(
    organizationCode,
    {
      page,
      limit,
      sort,
      order,
      q: query,
      courseId: courseId || undefined,
      storeId: selectedStoreId || '',
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );

  const schedules = schedulesResponse?.items ?? [];
  const totalItems = schedulesResponse?.total ?? 0;

  const deleteScheduleMutation = useScheduleControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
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

  const courseOptions = useMemo(
    () =>
      courses.map((c) => ({
        value: c.id,
        label: c.name || c.id,
      })),
    [courses],
  );

  const columns: Column<Schedule>[] = [
    {
      header: 'メニュー名',
      render: (s) => ((s as any).courseName as string) || s.courseId,
      className: 'min-w-[160px]',
    },
    {
      header: '開始時刻',
      render: (s) => s.startTime || '-',
      sortKey: 'startTime',
      className: 'min-w-[100px]',
    },
    {
      header: '終了時刻',
      render: (s) => s.endTime || '-',
      sortKey: 'endTime',
      className: 'min-w-[100px]',
    },
    {
      header: '繰り返し',
      render: (s) => formatRecurrencePattern(s.recurrencePattern),
      className: 'min-w-[150px]',
    },
    {
      header: '開始日',
      render: (s) => formatUTCDateToJST(s.recurrenceStartAt),
      sortKey: 'recurrenceStartAt',
      className: 'min-w-[120px]',
    },
    {
      header: '終了日',
      render: (s) => formatUTCDateToJST(s.recurrenceEndAt),
      sortKey: 'recurrenceEndAt',
      className: 'min-w-[120px]',
    },
  ];

  return (
    <EmployeeLayout>
      <MasterSearchList
        itemName="メニュースケジュール"
        resourceName="schedules"
        data={schedules}
        isLoading={isLoading}
        error={error as Error}
        onDelete={async (schedule) => {
          await deleteScheduleMutation.mutateAsync({ organizationCode, id: schedule.id });
        }}
        columns={columns}
        searchPlaceholder="メニュー名で検索..."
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
          </div>
        }
      />
    </EmployeeLayout>
  );
}
