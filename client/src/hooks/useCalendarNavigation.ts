import { useState, useEffect, useRef, useMemo, RefObject } from 'react';
import { addDays, addMonths, startOfDay } from 'date-fns';
import { generateWeekDays, isCurrentWeek as checkIsCurrentWeek } from '@/lib/calendar-utils';

interface UseCalendarNavigationResult {
  currentWeekStart: Date;
  weekDays: Date[];
  isCurrentWeek: boolean;
  canGoToNextWeek: boolean;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  goToToday: () => void;
}

/** 週選択で進められる先の上限（今日から2ヶ月後まで） */
const MAX_WEEKS_AHEAD_MONTHS = 2;

/**
 * カレンダー週ナビゲーション用フック
 */
export function useCalendarNavigation(): UseCalendarNavigationResult {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => startOfDay(new Date()));

  const weekDays = useMemo(() => {
    return generateWeekDays(currentWeekStart);
  }, [currentWeekStart]);

  const isCurrentWeek = useMemo(() => {
    return checkIsCurrentWeek(currentWeekStart);
  }, [currentWeekStart]);

  const canGoToNextWeek = useMemo(() => {
    const limit = startOfDay(addMonths(new Date(), MAX_WEEKS_AHEAD_MONTHS));
    const nextWeekStart = addDays(currentWeekStart, 7);
    return nextWeekStart <= limit;
  }, [currentWeekStart]);

  const goToPreviousWeek = () => {
    setCurrentWeekStart((prev) => addDays(prev, -7));
  };

  const goToNextWeek = () => {
    if (!canGoToNextWeek) return;
    setCurrentWeekStart((prev) => addDays(prev, 7));
  };

  const goToToday = () => {
    setCurrentWeekStart(startOfDay(new Date()));
  };

  return {
    currentWeekStart,
    weekDays,
    isCurrentWeek,
    canGoToNextWeek,
    goToPreviousWeek,
    goToNextWeek,
    goToToday,
  };
}

interface UseCalendarScrollSyncResult {
  calendarScrollRef: RefObject<HTMLDivElement>;
  headerScrollRef: RefObject<HTMLDivElement>;
  calendarCardRef: RefObject<HTMLDivElement>;
  isHeaderSticky: boolean;
}

/**
 * カレンダーのスクロール同期用フック
 */
export function useCalendarScrollSync(): UseCalendarScrollSyncResult {
  const calendarScrollRef = useRef<HTMLDivElement>(null);
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const calendarCardRef = useRef<HTMLDivElement>(null);
  const [isHeaderSticky, setIsHeaderSticky] = useState(false);

  // カレンダーが画面上TOPに到達したかを監視（日付ヘッダーのsticky制御用）
  useEffect(() => {
    const handleScroll = () => {
      if (!calendarCardRef.current) return;

      const rect = calendarCardRef.current.getBoundingClientRect();
      setIsHeaderSticky(rect.top <= 0);
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // 日付ヘッダーとカレンダー本体の横スクロールを同期
  useEffect(() => {
    const calendarEl = calendarScrollRef.current;
    const headerEl = headerScrollRef.current;

    if (!calendarEl || !headerEl) return;

    const handleCalendarScroll = () => {
      if (headerEl) {
        headerEl.scrollLeft = calendarEl.scrollLeft;
      }
    };

    const handleHeaderScroll = () => {
      if (calendarEl) {
        calendarEl.scrollLeft = headerEl.scrollLeft;
      }
    };

    calendarEl.addEventListener('scroll', handleCalendarScroll, { passive: true });
    headerEl.addEventListener('scroll', handleHeaderScroll, { passive: true });

    return () => {
      calendarEl.removeEventListener('scroll', handleCalendarScroll);
      headerEl.removeEventListener('scroll', handleHeaderScroll);
    };
  }, []);

  return {
    calendarScrollRef,
    headerScrollRef,
    calendarCardRef,
    isHeaderSticky,
  };
}
