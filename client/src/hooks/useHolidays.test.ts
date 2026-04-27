import { renderHook } from '@testing-library/react';
import { useHolidays, isHoliday } from './useHolidays';
import { useGeneralControllerGetHolidays } from '@/api/generated/general/general';
import { format } from 'date-fns';

// Mock dependencies
jest.mock('@/api/generated/general/general', () => ({
  useGeneralControllerGetHolidays: jest.fn(),
}));

describe('useHolidays', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return empty set when holidays data is undefined', () => {
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: undefined,
    });

    const { result } = renderHook(() => useHolidays('org1', 'store1'));

    expect(result.current).toEqual(new Set<string>());
    expect(useGeneralControllerGetHolidays).toHaveBeenCalledWith('org1', 'store1', {
      query: {
        enabled: true,
      },
    });
  });

  it('should return empty set when holidays data is null', () => {
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: null,
    });

    const { result } = renderHook(() => useHolidays('org1', 'store1'));

    expect(result.current).toEqual(new Set<string>());
  });

  it('should return set of holiday date strings when holidays data is provided with Date objects', () => {
    const holiday1 = new Date('2024-01-01');
    const holiday2 = new Date('2024-01-15');
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: [
        { date: holiday1, name: '元日' },
        { date: holiday2, name: '成人の日' },
      ],
    });

    const { result } = renderHook(() => useHolidays('org1', 'store1'));

    expect(result.current).toEqual(new Set(['2024-01-01', '2024-01-15']));
  });

  it('should return set of holiday date strings when holidays data is provided with string dates', () => {
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: [
        { date: '2024-01-01T00:00:00Z', name: '元日' },
        { date: '2024-01-15T00:00:00Z', name: '成人の日' },
      ],
    });

    const { result } = renderHook(() => useHolidays('org1', 'store1'));

    expect(result.current).toEqual(new Set(['2024-01-01', '2024-01-15']));
  });

  it('should disable query when organizationCode is not provided', () => {
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: undefined,
    });

    renderHook(() => useHolidays(undefined, 'store1'));

    expect(useGeneralControllerGetHolidays).toHaveBeenCalledWith('', 'store1', {
      query: {
        enabled: false,
      },
    });
  });

  it('should disable query when storeCode is not provided', () => {
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: undefined,
    });

    renderHook(() => useHolidays('org1', undefined));

    expect(useGeneralControllerGetHolidays).toHaveBeenCalledWith('org1', '', {
      query: {
        enabled: false,
      },
    });
  });

  it('should disable query when both organizationCode and storeCode are not provided', () => {
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: undefined,
    });

    renderHook(() => useHolidays(undefined, undefined));

    expect(useGeneralControllerGetHolidays).toHaveBeenCalledWith('', '', {
      query: {
        enabled: false,
      },
    });
  });

  it('should enable query when both organizationCode and storeCode are provided', () => {
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: [],
    });

    renderHook(() => useHolidays('org1', 'store1'));

    expect(useGeneralControllerGetHolidays).toHaveBeenCalledWith('org1', 'store1', {
      query: {
        enabled: true,
      },
    });
  });

  it('should handle empty holidays array', () => {
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: [],
    });

    const { result } = renderHook(() => useHolidays('org1', 'store1'));

    expect(result.current).toEqual(new Set<string>());
  });

  it('should handle mixed Date and string dates', () => {
    const holiday1 = new Date('2024-01-01');
    (useGeneralControllerGetHolidays as jest.Mock).mockReturnValue({
      data: [
        { date: holiday1, name: '元日' },
        { date: '2024-01-15T00:00:00Z', name: '成人の日' },
      ],
    });

    const { result } = renderHook(() => useHolidays('org1', 'store1'));

    expect(result.current).toEqual(new Set(['2024-01-01', '2024-01-15']));
  });
});

describe('isHoliday', () => {
  it('should return true when date is in holidayDates set', () => {
    const date = new Date('2024-01-01');
    const holidayDates = new Set(['2024-01-01', '2024-01-15']);

    expect(isHoliday(date, holidayDates)).toBe(true);
  });

  it('should return false when date is not in holidayDates set', () => {
    const date = new Date('2024-01-02');
    const holidayDates = new Set(['2024-01-01', '2024-01-15']);

    expect(isHoliday(date, holidayDates)).toBe(false);
  });

  it('should return false when holidayDates is empty', () => {
    const date = new Date('2024-01-01');
    const holidayDates = new Set<string>();

    expect(isHoliday(date, holidayDates)).toBe(false);
  });

  it('should format date correctly using yyyy-MM-dd format', () => {
    const date = new Date('2024-12-31T23:59:59Z');
    const holidayDates = new Set([format(date, 'yyyy-MM-dd')]);

    expect(isHoliday(date, holidayDates)).toBe(true);
  });
});
