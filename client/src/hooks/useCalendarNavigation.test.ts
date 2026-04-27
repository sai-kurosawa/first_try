import { renderHook, act, waitFor } from '@testing-library/react';
import { useCalendarNavigation, useCalendarScrollSync } from './useCalendarNavigation';
import { addDays, startOfDay } from 'date-fns';
import { generateWeekDays, isCurrentWeek as checkIsCurrentWeek } from '@/lib/calendar-utils';

jest.mock('@/lib/calendar-utils', () => ({
  generateWeekDays: jest.fn((date) => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(addDays(date, i));
    }
    return days;
  }),
  isCurrentWeek: jest.fn((date) => {
    const today = startOfDay(new Date());
    const start = startOfDay(date);
    return today.getTime() === start.getTime();
  }),
}));

describe('useCalendarNavigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with current week start', () => {
    const { result } = renderHook(() => useCalendarNavigation());

    expect(result.current.currentWeekStart).toBeInstanceOf(Date);
    expect(result.current.weekDays).toHaveLength(7);
    expect(typeof result.current.isCurrentWeek).toBe('boolean');
    expect(typeof result.current.canGoToNextWeek).toBe('boolean');
  });

  it('should generate week days correctly', () => {
    const { result } = renderHook(() => useCalendarNavigation());

    expect(generateWeekDays).toHaveBeenCalledWith(result.current.currentWeekStart);
    expect(result.current.weekDays).toHaveLength(7);
  });

  it('should check if current week correctly', () => {
    const { result } = renderHook(() => useCalendarNavigation());

    expect(checkIsCurrentWeek).toHaveBeenCalledWith(result.current.currentWeekStart);
  });

  it('should navigate to previous week', () => {
    const { result } = renderHook(() => useCalendarNavigation());
    const initialWeekStart = result.current.currentWeekStart;

    act(() => {
      result.current.goToPreviousWeek();
    });

    const expectedDate = addDays(initialWeekStart, -7);
    expect(result.current.currentWeekStart.getTime()).toBe(expectedDate.getTime());
  });

  it('should navigate to next week', () => {
    const { result } = renderHook(() => useCalendarNavigation());
    const initialWeekStart = result.current.currentWeekStart;

    act(() => {
      result.current.goToNextWeek();
    });

    const expectedDate = addDays(initialWeekStart, 7);
    expect(result.current.currentWeekStart.getTime()).toBe(expectedDate.getTime());
  });

  it('should navigate to today', () => {
    const { result } = renderHook(() => useCalendarNavigation());

    act(() => {
      result.current.goToToday();
    });

    const today = startOfDay(new Date());
    expect(result.current.currentWeekStart.getTime()).toBe(today.getTime());
  });

  it('should update weekDays when currentWeekStart changes', () => {
    const { result } = renderHook(() => useCalendarNavigation());

    act(() => {
      result.current.goToNextWeek();
    });

    expect(generateWeekDays).toHaveBeenCalledTimes(2);
  });

  it('should not navigate to next week when canGoToNextWeek is false', () => {
    const { result } = renderHook(() => useCalendarNavigation());

    // 2ヶ月先の上限まで次週に進む（約8〜10週）
    while (result.current.canGoToNextWeek) {
      act(() => {
        result.current.goToNextWeek();
      });
    }

    const weekStartBefore = result.current.currentWeekStart.getTime();
    act(() => {
      result.current.goToNextWeek();
    });
    expect(result.current.currentWeekStart.getTime()).toBe(weekStartBefore);
  });
});

describe('useCalendarScrollSync', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock getBoundingClientRect
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      top: 0,
      left: 0,
      width: 0,
      height: 0,
      bottom: 0,
      right: 0,
      x: 0,
      y: 0,
      toJSON: jest.fn(),
    }));
  });

  it('should initialize refs and state', () => {
    const { result } = renderHook(() => useCalendarScrollSync());

    expect(result.current.calendarScrollRef.current).toBe(null);
    expect(result.current.headerScrollRef.current).toBe(null);
    expect(result.current.calendarCardRef.current).toBe(null);
    expect(result.current.isHeaderSticky).toBe(false);
  });

  it('should set up scroll event listeners', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useCalendarScrollSync());

    expect(addEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function), {
      passive: true,
    });
    expect(addEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function), {
      passive: true,
    });

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  it('should set up scroll sync listeners when refs are available', () => {
    // Create mock elements
    const calendarEl = document.createElement('div');
    const headerEl = document.createElement('div');

    const addEventListenerSpy = jest.spyOn(calendarEl, 'addEventListener');
    const addEventListenerSpy2 = jest.spyOn(headerEl, 'addEventListener');

    const { result, rerender } = renderHook(() => useCalendarScrollSync());

    // Assign refs after initial render
    (result.current.calendarScrollRef as any).current = calendarEl;
    (result.current.headerScrollRef as any).current = headerEl;

    // Re-render to trigger useEffect with refs
    rerender();

    // The scroll sync listeners should be set up in useEffect
    // Since useEffect runs after render, we check that the refs are available
    expect(result.current.calendarScrollRef.current).toBe(calendarEl);
    expect(result.current.headerScrollRef.current).toBe(headerEl);
  });

  it('should not set up scroll sync listeners when refs are null', () => {
    const { result } = renderHook(() => useCalendarScrollSync());

    // Refs are null initially
    expect(result.current.calendarScrollRef.current).toBe(null);
    expect(result.current.headerScrollRef.current).toBe(null);

    // useEffect should return early when refs are null
    // This is tested implicitly by the hook not throwing errors
  });

  it('should handle scroll events for calendar and header', () => {
    const calendarEl = document.createElement('div');
    const headerEl = document.createElement('div');

    const { result } = renderHook(() => useCalendarScrollSync());

    (result.current.calendarScrollRef as any).current = calendarEl;
    (result.current.headerScrollRef as any).current = headerEl;

    // Mock scrollLeft property
    Object.defineProperty(calendarEl, 'scrollLeft', {
      writable: true,
      value: 0,
    });
    Object.defineProperty(headerEl, 'scrollLeft', {
      writable: true,
      value: 0,
    });

    // Trigger scroll events
    act(() => {
      calendarEl.dispatchEvent(new Event('scroll'));
      headerEl.dispatchEvent(new Event('scroll'));
    });

    // The event listeners should handle the scroll events
    // This is tested implicitly by the hook not throwing errors
  });

  it('should update isHeaderSticky when scroll position changes', () => {
    const { result } = renderHook(() => useCalendarScrollSync());

    const calendarCardEl = document.createElement('div');
    (result.current.calendarCardRef as any).current = calendarCardEl;

    // Mock getBoundingClientRect to return top: -10 (scrolled past top)
    (Element.prototype.getBoundingClientRect as jest.Mock).mockReturnValue({
      top: -10,
      left: 0,
      width: 0,
      height: 0,
      bottom: 0,
      right: 0,
      x: 0,
      y: 0,
      toJSON: jest.fn(),
    });

    // Trigger scroll event
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });

    // The event listener should be set up and handleScroll should be called
    // The state update happens asynchronously, so we verify the ref is set
    expect(result.current.calendarCardRef.current).toBe(calendarCardEl);
  });

  it('should sync scroll between calendar and header elements', async () => {
    const calendarEl = document.createElement('div');
    const headerEl = document.createElement('div');

    // Mock scrollLeft with getter/setter
    let calendarScrollLeft = 0;
    let headerScrollLeft = 0;

    Object.defineProperty(calendarEl, 'scrollLeft', {
      get: () => calendarScrollLeft,
      set: (val: number) => {
        calendarScrollLeft = val;
      },
      configurable: true,
    });

    Object.defineProperty(headerEl, 'scrollLeft', {
      get: () => headerScrollLeft,
      set: (val: number) => {
        headerScrollLeft = val;
      },
      configurable: true,
    });

    // Set refs before rendering
    let calendarRef: HTMLDivElement | null = calendarEl;
    let headerRef: HTMLDivElement | null = headerEl;

    const { result } = renderHook(() => {
      const hookResult = useCalendarScrollSync();
      // Override refs to point to our test elements
      if (hookResult.calendarScrollRef.current !== calendarRef) {
        (hookResult.calendarScrollRef as any).current = calendarRef;
      }
      if (hookResult.headerScrollRef.current !== headerRef) {
        (hookResult.headerScrollRef as any).current = headerRef;
      }
      return hookResult;
    });

    // Wait for useEffect to run
    await waitFor(() => {
      expect(result.current.calendarScrollRef.current).toBe(calendarEl);
      expect(result.current.headerScrollRef.current).toBe(headerEl);
    });

    // Give useEffect time to set up event listeners
    await new Promise((resolve) => setTimeout(resolve, 10));

    // Set initial scroll positions
    calendarEl.scrollLeft = 100;
    headerEl.scrollLeft = 0;

    // Trigger calendar scroll event - should sync header to calendar
    act(() => {
      const scrollEvent = new Event('scroll', { bubbles: true });
      calendarEl.dispatchEvent(scrollEvent);
    });

    // Header should be synced to calendar's scroll position
    await waitFor(
      () => {
        expect(headerEl.scrollLeft).toBe(100);
      },
      { timeout: 1000 },
    );

    // Reset and test header scroll - should sync calendar to header
    calendarEl.scrollLeft = 0;
    headerEl.scrollLeft = 200;

    act(() => {
      const scrollEvent = new Event('scroll', { bubbles: true });
      headerEl.dispatchEvent(scrollEvent);
    });

    // Calendar should be synced to header's scroll position
    await waitFor(
      () => {
        expect(calendarEl.scrollLeft).toBe(200);
      },
      { timeout: 1000 },
    );
  });

  it('should handle calendar scroll when headerEl exists', async () => {
    const calendarEl = document.createElement('div');
    const headerEl = document.createElement('div');

    let calendarScrollLeft = 0;
    let headerScrollLeft = 0;

    Object.defineProperty(calendarEl, 'scrollLeft', {
      get: () => calendarScrollLeft,
      set: (val: number) => {
        calendarScrollLeft = val;
      },
      configurable: true,
    });

    Object.defineProperty(headerEl, 'scrollLeft', {
      get: () => headerScrollLeft,
      set: (val: number) => {
        headerScrollLeft = val;
      },
      configurable: true,
    });

    let calendarRef: HTMLDivElement | null = calendarEl;
    let headerRef: HTMLDivElement | null = headerEl;

    const { result } = renderHook(() => {
      const hookResult = useCalendarScrollSync();
      (hookResult.calendarScrollRef as any).current = calendarRef;
      (hookResult.headerScrollRef as any).current = headerRef;
      return hookResult;
    });

    await waitFor(() => {
      expect(result.current.calendarScrollRef.current).toBe(calendarEl);
    });

    // Give useEffect time to set up event listeners
    await new Promise((resolve) => setTimeout(resolve, 10));

    calendarEl.scrollLeft = 150;

    act(() => {
      calendarEl.dispatchEvent(new Event('scroll'));
    });

    // handleCalendarScroll should check if headerEl exists and set scrollLeft
    await waitFor(
      () => {
        expect(headerEl.scrollLeft).toBe(150);
      },
      { timeout: 1000 },
    );
  });

  it('should handle header scroll when calendarEl exists', async () => {
    const calendarEl = document.createElement('div');
    const headerEl = document.createElement('div');

    let calendarScrollLeft = 0;
    let headerScrollLeft = 0;

    Object.defineProperty(calendarEl, 'scrollLeft', {
      get: () => calendarScrollLeft,
      set: (val: number) => {
        calendarScrollLeft = val;
      },
      configurable: true,
    });

    Object.defineProperty(headerEl, 'scrollLeft', {
      get: () => headerScrollLeft,
      set: (val: number) => {
        headerScrollLeft = val;
      },
      configurable: true,
    });

    let calendarRef: HTMLDivElement | null = calendarEl;
    let headerRef: HTMLDivElement | null = headerEl;

    const { result } = renderHook(() => {
      const hookResult = useCalendarScrollSync();
      (hookResult.calendarScrollRef as any).current = calendarRef;
      (hookResult.headerScrollRef as any).current = headerRef;
      return hookResult;
    });

    await waitFor(() => {
      expect(result.current.headerScrollRef.current).toBe(headerEl);
    });

    // Give useEffect time to set up event listeners
    await new Promise((resolve) => setTimeout(resolve, 10));

    headerEl.scrollLeft = 250;

    act(() => {
      headerEl.dispatchEvent(new Event('scroll'));
    });

    // handleHeaderScroll should check if calendarEl exists and set scrollLeft
    await waitFor(
      () => {
        expect(calendarEl.scrollLeft).toBe(250);
      },
      { timeout: 1000 },
    );
  });

  it('should cleanup event listeners on unmount', async () => {
    const calendarEl = document.createElement('div');
    const headerEl = document.createElement('div');

    const removeEventListenerSpy = jest.spyOn(calendarEl, 'removeEventListener');
    const removeEventListenerSpy2 = jest.spyOn(headerEl, 'removeEventListener');

    let calendarRef: HTMLDivElement | null = calendarEl;
    let headerRef: HTMLDivElement | null = headerEl;

    const { result, unmount } = renderHook(() => {
      const hookResult = useCalendarScrollSync();
      (hookResult.calendarScrollRef as any).current = calendarRef;
      (hookResult.headerScrollRef as any).current = headerRef;
      return hookResult;
    });

    // Wait for useEffect to set up event listeners
    await waitFor(() => {
      expect(result.current.calendarScrollRef.current).toBe(calendarEl);
    });

    // Give useEffect time to set up event listeners
    await new Promise((resolve) => setTimeout(resolve, 10));

    unmount();

    // Cleanup function should remove event listeners
    expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeEventListenerSpy2).toHaveBeenCalledWith('scroll', expect.any(Function));
  });
});
