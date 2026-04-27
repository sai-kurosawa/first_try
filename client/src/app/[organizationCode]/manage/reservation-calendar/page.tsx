'use client';

import { useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import {
  useSessionControllerFindAll,
  useSessionControllerUpdate,
  getSessionControllerFindAllQueryKey,
} from '@/api/generated/sessions/sessions';
import {
  useReservationControllerFindAll,
  getReservationControllerFindAllQueryKey,
} from '@/api/generated/reservations/reservations';
import { useCourseControllerFindAll } from '@/api/generated/courses/courses';
import type { SessionResponseDto } from '@/api/model';
import type { ReservationResponseDto } from '@/api/model';
import { ReservationResponseDtoStatus } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import Link from 'next/link';
import { parseISO, format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { formatUTCDateTimeToJST } from '@/lib/timezone-utils';
import { getAdminPath } from '@/lib/routes';
import { useHolidayControllerFindAll } from '@/api/generated/holidays/holidays';

const TIME_SLOTS = Array.from({ length: 17 }, (_, i) => i + 6); // 6:00 - 22:00
const WEEKDAYS = ['月', '火', '水', '木', '金', '土', '日'];

function getTodayStart(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function getWeekDates(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getHourFromISO(isoString: string): number {
  const date = parseISO(isoString);
  return date.getHours() + date.getMinutes() / 60;
}

export default function ReservationCalendarPage() {
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();

  const [weekStart, setWeekStart] = useState(() => getTodayStart());
  const [selectedCourseIds, setSelectedCourseIds] = useState<Set<string>>(new Set());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [selectedSessionForReservations, setSelectedSessionForReservations] =
    useState<SessionResponseDto | null>(null);
  const [sessionToDeactivate, setSessionToDeactivate] = useState<SessionResponseDto | null>(null);

  const weekDates = useMemo(() => getWeekDates(weekStart), [weekStart]);

  const { startTimeFrom, startTimeTo } = useMemo(() => {
    const start = new Date(weekDates[0]);
    start.setHours(0, 0, 0, 0);
    const end = new Date(weekDates[6]);
    end.setHours(23, 59, 59, 999);
    return {
      startTimeFrom: start.toISOString(),
      startTimeTo: end.toISOString(),
    };
  }, [weekDates]);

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
  const courseById = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);

  const { data: sessionsResponse } = useSessionControllerFindAll(
    organizationCode,
    {
      page: 1,
      limit: 500,
      sort: 'startAt',
      order: 'asc',
      storeId: selectedStoreId || '',
      startTimeFrom,
      startTimeTo,
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );

  const { data: holidaysResponse } = useHolidayControllerFindAll(
    organizationCode,
    {
      limit: 100,
      storeId: selectedStoreId || '',
      startDate: toDateKey(weekDates[0]),
      endDate: toDateKey(weekDates[6]),
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );

  const holidayDates = useMemo(() => {
    const items = holidaysResponse?.items ?? [];
    return new Set(
      items
        .map((h) => {
          const dateStr = h.date;
          if (!dateStr) return '';
          try {
            const parsed = parseISO(dateStr);
            return isNaN(parsed.getTime()) ? '' : format(parsed, 'yyyy-MM-dd');
          } catch {
            return '';
          }
        })
        .filter(Boolean),
    );
  }, [holidaysResponse?.items]);

  const { data: reservationsResponse } = useReservationControllerFindAll(
    organizationCode,
    {
      page: 1,
      limit: 500,
      sort: 'createdAt',
      order: 'asc',
      storeId: selectedStoreId || '',
      startTimeFrom,
      startTimeTo,
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );

  const sessions = useMemo(() => {
    const items = sessionsResponse?.items ?? [];
    if (selectedCourseIds.size === 0) return items;
    return items.filter((s) => selectedCourseIds.has(s.courseId));
  }, [sessionsResponse?.items, selectedCourseIds]);

  const reservationCountBySession = useMemo(() => {
    const items = reservationsResponse?.items ?? [];
    const map = new Map<string, { count: number; reservations: ReservationResponseDto[] }>();
    for (const r of items) {
      if (r.status === ReservationResponseDtoStatus.CANCELLED) continue;
      const existing = map.get(r.sessionId) ?? { count: 0, reservations: [] };
      existing.count += r.participantCount ?? 1;
      existing.reservations.push(r);
      map.set(r.sessionId, existing);
    }
    return map;
  }, [reservationsResponse?.items]);

  const sessionsBySlot = useMemo(() => {
    const map = new Map<string, SessionResponseDto[]>();
    for (const session of sessions) {
      if (!session.isActive) continue;
      const startDate = parseISO(session.startAt);
      const dateKey = toDateKey(startDate);
      const sessionStartHour = getHourFromISO(session.startAt);
      const startSlotHour = Math.floor(sessionStartHour);
      if (TIME_SLOTS.includes(startSlotHour)) {
        const slotKey = `${dateKey}-${startSlotHour}`;
        const list = map.get(slotKey) ?? [];
        list.push(session);
        map.set(slotKey, list);
      }
    }
    return map;
  }, [sessions]);

  const onCourseFilterChange = useCallback((id: string) => {
    setSelectedCourseIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const onClearCourseFilter = useCallback(() => {
    setSelectedCourseIds(new Set());
  }, []);

  const handleCalendarDateSelect = useCallback((date: Date | undefined) => {
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      setWeekStart(d);
      setCalendarOpen(false);
    }
  }, []);

  const prevWeek = useCallback(() => {
    setWeekStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 7);
      return d;
    });
  }, []);

  const nextWeek = useCallback(() => {
    setWeekStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 7);
      return d;
    });
  }, []);

  const goToToday = useCallback(() => {
    setWeekStart(getTodayStart());
  }, []);

  const deactivateSessionMutation = useSessionControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getReservationControllerFindAllQueryKey(organizationCode),
        });
        setSessionToDeactivate(null);
      },
    },
  });

  const confirmDeactivateSession = useCallback(() => {
    if (sessionToDeactivate) {
      deactivateSessionMutation.mutate({
        organizationCode,
        id: sessionToDeactivate.id,
        data: { isActive: false },
      });
    }
  }, [sessionToDeactivate, organizationCode, deactivateSessionMutation]);

  const weekRangeLabel = useMemo(() => {
    const start = weekDates[0];
    const end = weekDates[6];
    const yyyy = start.getFullYear();
    const startMD = `${String(start.getMonth() + 1).padStart(2, '0')}/${String(start.getDate()).padStart(2, '0')}`;
    const endMD = `${String(end.getMonth() + 1).padStart(2, '0')}/${String(end.getDate()).padStart(2, '0')}`;
    const startD = WEEKDAYS[start.getDay() === 0 ? 6 : start.getDay() - 1];
    const endD = WEEKDAYS[end.getDay() === 0 ? 6 : end.getDay() - 1];
    return `${yyyy}/${startMD}(${startD})~${endMD}(${endD})`;
  }, [weekDates]);

  return (
    <EmployeeLayout>
      <div className="space-y-4 w-full max-w-full px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900">予約カレンダー</h1>

        {/* フィルター */}
        <div className="flex flex-col gap-4 py-2">
          {/* メニュー */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700">メニュー:</span>
            <Button
              variant={selectedCourseIds.size === 0 ? 'outline' : 'ghost'}
              size="sm"
              onClick={onClearCourseFilter}
              className="h-8"
            >
              すべて
            </Button>
            {courses.map((course) => {
              const isSelected = selectedCourseIds.has(course.id);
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
        </div>

        {/* 週ナビゲーション + 実施日フィルター */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={prevWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[200px] text-center text-gray-700">
              {weekRangeLabel}
            </span>
            <Button variant="outline" size="icon" onClick={nextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              今週
            </Button>
            <div className="relative">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCalendarOpen(!calendarOpen)}
                className="h-8 w-8"
                aria-label="日付を選択"
              >
                <Calendar className="h-4 w-4" />
              </Button>
              {calendarOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setCalendarOpen(false)}
                    aria-hidden
                  />
                  <div className="absolute left-0 top-full z-50 mt-1 bg-white rounded-lg border border-gray-200 shadow-lg p-3">
                    <DayPicker
                      mode="single"
                      selected={weekDates[0]}
                      onSelect={handleCalendarDateSelect}
                      locale={ja}
                      className="rdp"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* カレンダー */}
        <div className="border border-gray-200 rounded-lg">
          {/* 日付ヘッダー（sticky: fixedヘッダー64px分を考慮） */}
          <div
            className="grid bg-gray-100 sticky top-16 z-10 rounded-t-lg border-b border-gray-200"
            style={{ gridTemplateColumns: '3.5rem repeat(7, minmax(0, 1fr))' }}
          >
            <div className="p-1.5 text-xs font-medium text-gray-600 border-r border-gray-200 bg-gray-100 rounded-tl-lg">
              時間
            </div>
            {weekDates.map((d, idx) => {
              const isSaturday = d.getDay() === 6;
              const isSunday = d.getDay() === 0;
              const isHolidayDate = holidayDates.has(toDateKey(d));
              const isRed = isSunday || isHolidayDate;
              const isBlue = isSaturday && !isRed;
              const isLast = idx === weekDates.length - 1;
              return (
                <div
                  key={d.toISOString()}
                  className={`p-1.5 text-center text-xs font-medium border-r border-gray-200 last:border-r-0 ${
                    isRed
                      ? 'bg-red-100 text-red-800'
                      : isBlue
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-700'
                  } ${isLast ? 'rounded-tr-lg' : ''}`}
                >
                  {String(d.getMonth() + 1).padStart(2, '0')}/{String(d.getDate()).padStart(2, '0')}
                  ({WEEKDAYS[d.getDay() === 0 ? 6 : d.getDay() - 1]})
                </div>
              );
            })}
          </div>

          {/* 時間スロット */}
          {TIME_SLOTS.map((hour) => (
            <div
              key={hour}
              className="grid min-h-[88px]"
              style={{ gridTemplateColumns: '3.5rem repeat(7, minmax(0, 1fr))' }}
            >
              <div className="p-1.5 text-xs text-gray-500 border-r border-b border-gray-200 bg-gray-50 flex items-start justify-center">
                {hour}:00
              </div>
              {weekDates.map((d) => {
                const dateKey = toDateKey(d);
                const slotKey = `${dateKey}-${hour}`;
                const slotSessions = sessionsBySlot.get(slotKey) ?? [];
                return (
                  <div
                    key={slotKey}
                    className="p-1 border-r border-b border-gray-200 last:border-r-0 flex flex-row gap-1 flex-wrap"
                  >
                    {slotSessions.map((session) => {
                      const info = reservationCountBySession.get(session.id);
                      const n = info?.count ?? 0;
                      const m = courseById.get(session.courseId)?.capacity ?? 0;
                      const hasReservations = (info?.reservations?.length ?? 0) > 0;

                      return (
                        <div
                          key={session.id}
                          className={`relative flex items-center justify-between gap-1 px-2 py-1 rounded text-xs min-w-0 flex-1 shrink-0 basis-0 cursor-pointer ${
                            hasReservations
                              ? 'bg-blue-100 border border-blue-300 text-blue-900 hover:bg-blue-200'
                              : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                          }`}
                          onClick={() => setSelectedSessionForReservations(session)}
                          role="button"
                        >
                          <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                            <div
                              className="font-medium line-clamp-2 leading-tight break-words"
                              title={session.courseName}
                            >
                              {session.courseName || '-'}
                            </div>
                            <div className="text-gray-600 shrink-0">
                              {n}/{m}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}

          {/* 日付フッター */}
          <div
            className="grid bg-gray-100 rounded-b-lg border-t border-gray-200"
            style={{ gridTemplateColumns: '3.5rem repeat(7, minmax(0, 1fr))' }}
          >
            <div className="p-1.5 text-xs font-medium text-gray-600 border-r border-gray-200 bg-gray-100 rounded-bl-lg">
              時間
            </div>
            {weekDates.map((d, idx) => {
              const isSaturday = d.getDay() === 6;
              const isSunday = d.getDay() === 0;
              const isHolidayDate = holidayDates.has(toDateKey(d));
              const isRed = isSunday || isHolidayDate;
              const isBlue = isSaturday && !isRed;
              const isLast = idx === weekDates.length - 1;
              return (
                <div
                  key={d.toISOString()}
                  className={`p-1.5 text-center text-xs font-medium border-r border-gray-200 last:border-r-0 ${
                    isRed
                      ? 'bg-red-100 text-red-800'
                      : isBlue
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-700'
                  } ${isLast ? 'rounded-br-lg' : ''}`}
                >
                  {String(d.getMonth() + 1).padStart(2, '0')}/{String(d.getDate()).padStart(2, '0')}
                  ({WEEKDAYS[d.getDay() === 0 ? 6 : d.getDay() - 1]})
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 予約一覧ダイアログ */}
      <Dialog
        open={!!selectedSessionForReservations}
        onOpenChange={(open) => !open && setSelectedSessionForReservations(null)}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col gap-2 p-4">
          <DialogHeader className="space-y-0.5 pb-1">
            <DialogTitle className="text-base">
              {selectedSessionForReservations?.courseName} - 予約一覧
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto min-h-0">
            {selectedSessionForReservations && (
              <ReservationList
                organizationCode={organizationCode}
                session={selectedSessionForReservations}
                reservations={
                  reservationCountBySession.get(selectedSessionForReservations.id)?.reservations ??
                  []
                }
              />
            )}
          </div>
          {selectedSessionForReservations &&
            (() => {
              const reservations =
                reservationCountBySession.get(selectedSessionForReservations.id)?.reservations ??
                [];
              const hasReservations = reservations.length > 0;
              return !hasReservations ? (
                <div className="flex justify-end pt-2 mt-2 -mr-4 -mb-4 pr-3 pb-3">
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setSessionToDeactivate(selectedSessionForReservations);
                      setSelectedSessionForReservations(null);
                    }}
                    disabled={deactivateSessionMutation.isPending}
                  >
                    無効化
                  </Button>
                </div>
              ) : null;
            })()}
        </DialogContent>
      </Dialog>

      {/* 予約枠無効化確認ダイアログ */}
      <Dialog
        open={!!sessionToDeactivate}
        onOpenChange={(open) => !open && setSessionToDeactivate(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>予約枠を無効化しますか？</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            {sessionToDeactivate?.courseName}（
            {formatUTCDateTimeToJST(sessionToDeactivate?.startAt)}
            ）を無効化します。無効化された予約枠は予約を受け付けなくなります。
          </p>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setSessionToDeactivate(null)}>
              キャンセル
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeactivateSession}
              disabled={deactivateSessionMutation.isPending}
            >
              無効化
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </EmployeeLayout>
  );
}

function ReservationList({
  organizationCode,
  session,
  reservations,
}: {
  organizationCode: string;
  session: SessionResponseDto;
  reservations: ReservationResponseDto[];
}) {
  const statusLabels: Record<string, string> = {
    NEW: '新規',
    COMPLETED: '完了',
    CANCELLED: 'キャンセル（お客様都合）',
    NO_SHOW: 'キャンセル（無断）',
  };

  return (
    <div className="space-y-1.5">
      <p className="text-xs text-gray-600">
        {formatUTCDateTimeToJST(session.startAt)} - {formatUTCDateTimeToJST(session.endAt)}
      </p>
      {reservations.length === 0 ? (
        <p className="text-xs text-gray-500 py-2">予約はありません</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {reservations.map((r) => (
            <li key={r.id} className="py-2">
              <Link
                href={`${getAdminPath(organizationCode)}/reservations/${r.id}`}
                className="block hover:bg-gray-50 p-1.5 rounded -m-1.5"
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <span className="font-medium text-sm">{r.name}</span>
                    <span className="text-gray-500 ml-1 text-xs">({r.participantCount}名)</span>
                  </div>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                      r.status === 'CANCELLED'
                        ? 'bg-gray-200 text-gray-600'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {statusLabels[r.status] ?? r.status}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {r.email} {r.phone && ` / ${r.phone}`}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
