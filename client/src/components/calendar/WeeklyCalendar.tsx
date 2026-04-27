'use client';

import { RefObject, useMemo } from 'react';
import { format, isSameDay } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Circle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { parseUTCToJSTDate } from '@/lib/timezone-utils';
import {
  DAYS_MAP,
  getDayKey,
  SLOT_HEIGHT,
  calculateSessionTop,
  calculateSessionHeight,
  getAllTimeSlots,
  getDisplayTimeSlots,
  getSlotHeight,
} from '@/lib/calendar-utils';
import { PublicSession, PublicCourseInfo } from '@/hooks/useStoreCalendarData';
import { CourseSelector } from './CourseSelector';
import { useHolidays, isHoliday } from '@/hooks/useHolidays';

interface WeeklyCalendarProps {
  weekDays: Date[];
  isCurrentWeek: boolean;
  canGoToNextWeek?: boolean;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  goToToday: () => void;
  filteredSessions: PublicSession[];
  onSessionClick: (session: PublicSession) => void;
  storeStartTime?: string | null;
  storeEndTime?: string | null;
  // スクロール同期用refs
  calendarScrollRef: RefObject<HTMLDivElement>;
  headerScrollRef: RefObject<HTMLDivElement>;
  calendarCardRef: RefObject<HTMLDivElement>;
  isHeaderSticky: boolean;
  // コース選択用
  courses: PublicCourseInfo[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  // 祝日データ取得用
  organizationCode?: string;
  storeCode?: string;
  /** 店舗のテーマカラー（予約可能マーク○の色に使用） */
  storeMainColor?: string | null;
  /** カレンダー表示単位（分） */
  calendarSlotMinutes?: number;
}

/**
 * 週間カレンダーコンポーネント
 */
export function WeeklyCalendar({
  weekDays,
  isCurrentWeek,
  canGoToNextWeek = true,
  goToPreviousWeek,
  goToNextWeek,
  goToToday,
  filteredSessions,
  onSessionClick,
  storeStartTime,
  storeEndTime,
  calendarScrollRef,
  headerScrollRef,
  calendarCardRef,
  isHeaderSticky,
  courses,
  selectedCourseId,
  onSelectCourse,
  organizationCode,
  storeCode,
  storeMainColor,
  calendarSlotMinutes = 15,
}: WeeklyCalendarProps) {
  // 祝日データを取得
  const holidayDates = useHolidays(organizationCode, storeCode);
  // すべての時間スロットを取得
  const allTimeSlots = useMemo(() => {
    return getAllTimeSlots(storeStartTime, storeEndTime);
  }, [storeStartTime, storeEndTime]);

  // 指定された間隔の時間スロットを取得（表示用）
  const displayTimeSlots = useMemo(() => {
    return getDisplayTimeSlots(allTimeSlots, calendarSlotMinutes);
  }, [allTimeSlots, calendarSlotMinutes]);

  // スロットの高さを計算
  const slotHeight = useMemo(() => {
    return getSlotHeight(calendarSlotMinutes);
  }, [calendarSlotMinutes]);

  return (
    <>
      {/* プルダウン・週選択・日付ヘッダーをスクロール時も固定（高さを抑えたブロックのみ sticky） */}
      <div className="sticky top-0 z-30 bg-white -mx-4 px-4 pt-4 pb-0 sm:-mx-0 sm:px-0">
        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
          ご希望のメニュー、日時を選択してください。
        </label>

        {/* コース選択（上部）・プルダウン */}
        <CourseSelector
          courses={courses}
          selectedCourseId={selectedCourseId}
          onSelectCourse={onSelectCourse}
          showLabel={false}
          variant="dropdown"
        />

        {/* 日時ナビゲーション */}
        <CalendarNavigation
          weekDays={weekDays}
          isCurrentWeek={isCurrentWeek}
          canGoToNextWeek={canGoToNextWeek}
          goToPreviousWeek={goToPreviousWeek}
          goToNextWeek={goToNextWeek}
          goToToday={goToToday}
          showLabel={false}
        />

        {/* ヘッダー行（日付）— グリッドと横スクロール同期のため sticky ブロック内に配置 */}
        <div className="border-x border-gray-200">
          <CalendarHeader
            weekDays={weekDays}
            headerScrollRef={headerScrollRef}
            isHeaderSticky={false}
            holidayDates={holidayDates}
          />
        </div>
      </div>

      {/* カレンダー本体（グリッドのみ。sticky の外で縦スクロール） */}
      <Card
        ref={calendarCardRef}
        className="shadow-sm border border-gray-200 border-t-0 rounded-t-none relative"
      >
        <CardContent className="p-0 overflow-x-auto" ref={calendarScrollRef}>
          <div className="relative">
            {/* 背景のグリッド線 */}
            <CalendarGrid
              weekDays={weekDays}
              displayTimeSlots={displayTimeSlots}
              slotHeight={slotHeight}
              slotMinutes={calendarSlotMinutes}
            />

            {/* 予約枠の絶対配置レイヤー */}
            <SessionsLayer
              weekDays={weekDays}
              filteredSessions={filteredSessions}
              displayTimeSlots={displayTimeSlots}
              onSessionClick={onSessionClick}
              storeMainColor={storeMainColor}
              slotMinutes={calendarSlotMinutes}
            />
          </div>
        </CardContent>

        {/* フッター行（日付） */}
        <CalendarHeader
          weekDays={weekDays}
          headerScrollRef={{ current: null }}
          isHeaderSticky={false}
          isFooter={true}
          holidayDates={holidayDates}
        />
      </Card>

      {/* 日時ナビゲーション（下部） */}
      <div className="mt-3 sm:mt-4">
        <CalendarNavigation
          weekDays={weekDays}
          isCurrentWeek={isCurrentWeek}
          canGoToNextWeek={canGoToNextWeek}
          goToPreviousWeek={goToPreviousWeek}
          goToNextWeek={goToNextWeek}
          goToToday={goToToday}
          showLabel={false}
        />
      </div>
    </>
  );
}

/**
 * カレンダーナビゲーションコンポーネント
 */
interface CalendarNavigationProps {
  weekDays: Date[];
  isCurrentWeek: boolean;
  canGoToNextWeek?: boolean;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  goToToday: () => void;
  showLabel?: boolean;
}

function CalendarNavigation({
  weekDays,
  isCurrentWeek,
  canGoToNextWeek = true,
  goToPreviousWeek,
  goToNextWeek,
  goToToday,
  showLabel = true,
}: CalendarNavigationProps) {
  return (
    <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
      {showLabel && (
        <label className="text-xs sm:text-sm font-medium text-gray-700 whitespace-nowrap">
          ご希望の日時を選択してください
        </label>
      )}
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-1 sm:gap-2">
          {!isCurrentWeek ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={goToPreviousWeek}
              className="h-7 w-7 sm:h-8 sm:w-8 p-0 border-none"
            >
              <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          ) : (
            <div className="h-7 w-7 sm:h-8 sm:w-8"></div>
          )}
          <span className="text-xs sm:text-sm font-semibold min-w-[160px] sm:min-w-[200px] text-center">
            {format(weekDays[0], 'yyyy/MM/dd', { locale: ja })}（{DAYS_MAP[getDayKey(weekDays[0])]}
            ） ~ {format(weekDays[6], 'MM/dd', { locale: ja })}（{DAYS_MAP[getDayKey(weekDays[6])]}
            ）
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={goToNextWeek}
            disabled={!canGoToNextWeek}
            className="h-7 w-7 sm:h-8 sm:w-8 p-0 border-none disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
        </div>
        {!isCurrentWeek ? (
          <Button
            variant="outline"
            size="sm"
            onClick={goToToday}
            className="h-7 px-2 sm:h-8 sm:px-3 text-[10px] sm:text-xs"
          >
            今日へ戻る
          </Button>
        ) : (
          <div className="h-7 sm:h-8 w-[60px] sm:w-[72px]"></div>
        )}
      </div>
    </div>
  );
}

/**
 * カレンダーヘッダー（日付行）コンポーネント
 */
interface CalendarHeaderProps {
  weekDays: Date[];
  headerScrollRef: RefObject<HTMLDivElement>;
  isHeaderSticky: boolean;
  isFooter?: boolean;
}

interface CalendarHeaderProps {
  weekDays: Date[];
  headerScrollRef: RefObject<HTMLDivElement>;
  isHeaderSticky: boolean;
  isFooter?: boolean;
  holidayDates: Set<string>;
}

function CalendarHeader({
  weekDays,
  headerScrollRef,
  isHeaderSticky,
  isFooter = false,
  holidayDates,
}: CalendarHeaderProps) {
  return (
    <div
      ref={headerScrollRef}
      className={cn(
        'flex h-9 border-gray-200 bg-white z-20 overflow-hidden border-y',
        isHeaderSticky && 'sticky top-0',
      )}
    >
      <div className="w-12 sm:w-14 flex-shrink-0 border-r border-gray-200 bg-white"></div>
      <div className="flex-1 flex min-h-0">
        {weekDays.map((date) => {
          const dayKey = getDayKey(date);
          const isToday = isSameDay(date, new Date());
          const isSaturday = dayKey === 'saturday';
          const isSunday = dayKey === 'sunday';
          const isHolidayDate = isHoliday(date, holidayDates);
          const isSundayOrHoliday = isSunday || isHolidayDate;

          return (
            <div
              key={date.toISOString()}
              className={cn(
                'flex-1 text-center font-semibold flex items-center justify-center min-w-0 border-r border-gray-200 last:border-r-0',
                isToday && 'bg-black text-white',
                isSaturday && !isToday && 'bg-blue-200',
                isSundayOrHoliday && !isToday && 'bg-red-200',
              )}
            >
              <span className="text-xs">
                {format(date, 'd', { locale: ja })} ({DAYS_MAP[dayKey]})
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * カレンダーグリッド（背景）コンポーネント
 */
interface CalendarGridProps {
  weekDays: Date[];
  displayTimeSlots: string[];
  slotHeight: number;
  slotMinutes: number;
}

function CalendarGrid({ weekDays, displayTimeSlots, slotHeight, slotMinutes }: CalendarGridProps) {
  return (
    <div className="relative z-0">
      {displayTimeSlots.map((displayTime) => {
        const [, minute] = displayTime.split(':').map(Number);
        // 次のスロットがXX:00になる場合は境界線を濃くする
        const isHourBoundary = (minute + slotMinutes) % 60 === 0;
        const borderBottomClass = isHourBoundary ? 'border-gray-300' : 'border-gray-100';
        return (
          <div
            key={displayTime}
            className={cn('flex border-b group', borderBottomClass)}
            style={{ height: `${slotHeight}px`, boxSizing: 'border-box' }}
          >
            {/* 時間列 */}
            <div
              className="w-12 sm:w-14 flex-shrink-0 font-medium border-r border-gray-200 flex items-center justify-center"
              style={{ height: `${slotHeight}px`, boxSizing: 'border-box' }}
            >
              <span
                className={cn(
                  'text-xs font-mono',
                  minute === 0 ? 'text-gray-900' : 'text-gray-400',
                )}
              >
                {displayTime}
              </span>
            </div>

            {/* 日付ごとの空セル（背景用） */}
            <div className="flex-1 flex">
              {weekDays.map((date) => (
                <div
                  key={date.toISOString()}
                  className={cn(
                    'flex-1 border-r border-b border-gray-200 last:border-r-0 bg-gray-100',
                    isHourBoundary && 'border-b-gray-300',
                  )}
                  style={{ height: `${slotHeight}px`, boxSizing: 'border-box' }}
                ></div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * 予約枠表示レイヤーコンポーネント
 */
interface SessionsLayerProps {
  weekDays: Date[];
  filteredSessions: PublicSession[];
  displayTimeSlots: string[];
  onSessionClick: (session: PublicSession) => void;
  storeMainColor?: string | null;
  slotMinutes?: number;
}

function SessionsLayer({
  weekDays,
  filteredSessions,
  displayTimeSlots,
  onSessionClick,
  storeMainColor,
  slotMinutes = 15,
}: SessionsLayerProps) {
  return (
    <div className="absolute top-0 left-12 sm:left-14 right-0 bottom-0 pointer-events-none z-10">
      <div className="flex h-full">
        {weekDays.map((date) => {
          const sessionsForDay = filteredSessions.filter((s) => {
            const sessionDate = parseUTCToJSTDate(s.startAt);
            if (!sessionDate) return false;
            // JSTの日付部分を取得して比較
            const sessionYear = sessionDate.toLocaleString('en-US', {
              timeZone: 'Asia/Tokyo',
              year: 'numeric',
            });
            const sessionMonth = sessionDate.toLocaleString('en-US', {
              timeZone: 'Asia/Tokyo',
              month: 'numeric',
            });
            const sessionDay = sessionDate.toLocaleString('en-US', {
              timeZone: 'Asia/Tokyo',
              day: 'numeric',
            });
            const sessionDateJST = new Date(
              parseInt(sessionYear),
              parseInt(sessionMonth) - 1,
              parseInt(sessionDay),
            );
            return isSameDay(sessionDateJST, date);
          });

          return (
            <div key={date.toISOString()} className="flex-1 relative h-full">
              {sessionsForDay.map((session) => (
                <SessionCell
                  key={session.id}
                  session={session}
                  displayTimeSlots={displayTimeSlots}
                  onSessionClick={onSessionClick}
                  storeMainColor={storeMainColor}
                  slotMinutes={slotMinutes}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 予約枠セルコンポーネント
 */
interface SessionCellProps {
  session: PublicSession;
  displayTimeSlots: string[];
  onSessionClick: (session: PublicSession) => void;
  storeMainColor?: string | null;
  slotMinutes?: number;
}

function SessionCell({
  session,
  displayTimeSlots,
  onSessionClick,
  storeMainColor,
  slotMinutes = 15,
}: SessionCellProps) {
  if (!displayTimeSlots[0]) return null;

  const top = calculateSessionTop(
    session.startAt,
    displayTimeSlots[0],
    displayTimeSlots,
    slotMinutes,
  );
  const height = calculateSessionHeight(session.startAt, session.endAt, slotMinutes);

  const sessionStart = parseUTCToJSTDate(session.startAt);
  const now = new Date();
  const isPast = sessionStart ? sessionStart < now : false;
  const capacity = session.capacity;
  const currentCount = session.currentParticipantCount ?? 0;
  const remaining = capacity - currentCount;
  const isFull = remaining <= 0 && capacity > 0;
  const isReservable = session.isReservable ?? true; // デフォルトはtrue（後方互換性のため）

  // 予約可能で、過去でなく、満席でない場合のみクリック可能
  const isClickable = !isPast && !isFull && isReservable;

  const MAX_ICON_SIZE = 32;
  const iconSize = Math.min(height * 0.6, MAX_ICON_SIZE);

  return (
    <div
      style={{
        position: 'absolute',
        top: `${top}px`,
        height: `calc(${height}px - 1px)`,
        left: '0px',
        right: '0px',
      }}
      className="pointer-events-auto"
    >
      {isClickable ? (
        <button
          onClick={() => onSessionClick(session)}
          className={cn(
            'w-full h-full flex items-center justify-center transition-all cursor-pointer rounded-sm border shadow-sm',
            'bg-white border-gray-300 hover:border-black hover:bg-gray-50',
          )}
        >
          <Circle
            className={cn(!storeMainColor && 'text-black')}
            style={{
              width: iconSize,
              height: iconSize,
              ...(storeMainColor ? { color: storeMainColor } : {}),
            }}
            strokeWidth={4}
          />
        </button>
      ) : (
        <div
          className={cn(
            'w-full h-full flex items-center justify-center rounded-sm border border-gray-200 bg-gray-100 opacity-60',
          )}
        >
          {isFull ? (
            <X
              className="text-gray-600"
              style={{ width: iconSize, height: iconSize }}
              strokeWidth={4}
            />
          ) : (
            <Circle
              className="text-gray-600"
              style={{ width: iconSize, height: iconSize }}
              strokeWidth={4}
            />
          )}
        </div>
      )}
    </div>
  );
}
