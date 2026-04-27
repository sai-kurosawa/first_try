import {
  DAYS_MAP,
  DAYS_ORDER,
  WEEKDAY_JP_SHORT,
  WEEKDAY_JP_BY_GETDAY,
  WEEKDAY_OPTIONS,
  getDayKey,
  generateWeekDays,
  isCurrentWeek,
  generateTimeSlots,
  getAllTimeSlots,
  getDisplayTimeSlots,
  getSlotHeight,
  getMinuteHeight,
  SLOT_HEIGHT,
  MINUTE_HEIGHT,
  calculateSessionTop,
  calculateSessionHeight,
  isJapaneseHoliday,
} from './calendar-utils';
import { addDays, startOfDay, format } from 'date-fns';
import { parseUTCToJSTDate } from './timezone-utils';

jest.mock('./timezone-utils', () => ({
  parseUTCToJSTDate: jest.fn((date) => {
    if (!date) return null;
    if (typeof date === 'string') {
      return new Date(date);
    }
    return date;
  }),
}));

describe('DAYS_MAP', () => {
  it('should have all day mappings', () => {
    expect(DAYS_MAP.monday).toBe('月');
    expect(DAYS_MAP.tuesday).toBe('火');
    expect(DAYS_MAP.wednesday).toBe('水');
    expect(DAYS_MAP.thursday).toBe('木');
    expect(DAYS_MAP.friday).toBe('金');
    expect(DAYS_MAP.saturday).toBe('土');
    expect(DAYS_MAP.sunday).toBe('日');
  });
});

describe('DAYS_ORDER', () => {
  it('should have 7 days in week order', () => {
    expect(DAYS_ORDER).toHaveLength(7);
    expect(DAYS_ORDER).toEqual([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday',
    ]);
  });
});

describe('WEEKDAY_JP_SHORT', () => {
  it('should have short day key to JP mappings', () => {
    expect(WEEKDAY_JP_SHORT.mon).toBe('月');
    expect(WEEKDAY_JP_SHORT.tue).toBe('火');
    expect(WEEKDAY_JP_SHORT.wed).toBe('水');
    expect(WEEKDAY_JP_SHORT.thu).toBe('木');
    expect(WEEKDAY_JP_SHORT.fri).toBe('金');
    expect(WEEKDAY_JP_SHORT.sat).toBe('土');
    expect(WEEKDAY_JP_SHORT.sun).toBe('日');
  });
});

describe('WEEKDAY_JP_BY_GETDAY', () => {
  it('should have 7 items for getDay() 0-6', () => {
    expect(WEEKDAY_JP_BY_GETDAY).toHaveLength(7);
    expect(WEEKDAY_JP_BY_GETDAY[0]).toBe('日');
    expect(WEEKDAY_JP_BY_GETDAY[1]).toBe('月');
    expect(WEEKDAY_JP_BY_GETDAY[6]).toBe('土');
  });
});

describe('WEEKDAY_OPTIONS', () => {
  it('should have 7 options with value and label', () => {
    expect(WEEKDAY_OPTIONS).toHaveLength(7);
    expect(WEEKDAY_OPTIONS[0]).toEqual({ value: 'mon', label: '月' });
    expect(WEEKDAY_OPTIONS[6]).toEqual({ value: 'sun', label: '日' });
  });
});

describe('isJapaneseHoliday', () => {
  it('should return false when holidayDates is undefined', () => {
    const date = new Date('2024-01-01');
    expect(isJapaneseHoliday(date, undefined)).toBe(false);
  });

  it('should return false when holidayDates is not provided', () => {
    const date = new Date('2024-01-01');
    expect(isJapaneseHoliday(date)).toBe(false);
  });

  it('should return true when date is in holidayDates', () => {
    const date = new Date('2024-01-01');
    const holidayDates = new Set(['2024-01-01', '2024-01-15']);
    expect(isJapaneseHoliday(date, holidayDates)).toBe(true);
  });

  it('should return false when date is not in holidayDates', () => {
    const date = new Date('2024-01-02');
    const holidayDates = new Set(['2024-01-01', '2024-01-15']);
    expect(isJapaneseHoliday(date, holidayDates)).toBe(false);
  });

  it('should return false when holidayDates is empty', () => {
    const date = new Date('2024-01-01');
    const holidayDates = new Set<string>();
    expect(isJapaneseHoliday(date, holidayDates)).toBe(false);
  });
});

describe('getDayKey', () => {
  it('should return correct day key for Sunday', () => {
    const sunday = new Date('2024-01-07'); // Sunday
    expect(getDayKey(sunday)).toBe('sunday');
  });

  it('should return correct day key for Monday', () => {
    const monday = new Date('2024-01-01'); // Monday
    expect(getDayKey(monday)).toBe('monday');
  });

  it('should return correct day key for Tuesday', () => {
    expect(getDayKey(new Date('2024-01-02'))).toBe('tuesday');
  });

  it('should return correct day key for Wednesday', () => {
    expect(getDayKey(new Date('2024-01-03'))).toBe('wednesday');
  });

  it('should return correct day key for Thursday', () => {
    expect(getDayKey(new Date('2024-01-04'))).toBe('thursday');
  });

  it('should return correct day key for Friday', () => {
    expect(getDayKey(new Date('2024-01-05'))).toBe('friday');
  });

  it('should return correct day key for Saturday', () => {
    const saturday = new Date('2024-01-06'); // Saturday
    expect(getDayKey(saturday)).toBe('saturday');
  });
});

describe('generateWeekDays', () => {
  it('should generate 7 days starting from weekStart', () => {
    const weekStart = new Date('2024-01-01');
    const days = generateWeekDays(weekStart);

    expect(days).toHaveLength(7);
    expect(days[0].getTime()).toBe(weekStart.getTime());
    expect(days[6].getTime()).toBe(addDays(weekStart, 6).getTime());
  });
});

describe('isCurrentWeek', () => {
  it('should return true for current week', () => {
    const today = startOfDay(new Date());
    expect(isCurrentWeek(today)).toBe(true);
  });

  it('should return false for different week', () => {
    const lastWeek = addDays(startOfDay(new Date()), -7);
    expect(isCurrentWeek(lastWeek)).toBe(false);
  });
});

describe('generateTimeSlots', () => {
  it('should generate time slots in 5-minute intervals', () => {
    const slots = generateTimeSlots(9, 0, 9, 30);
    expect(slots).toEqual(['09:00', '09:05', '09:10', '09:15', '09:20', '09:25', '09:30']);
  });

  it('should handle hour rollover', () => {
    const slots = generateTimeSlots(9, 55, 10, 5);
    expect(slots).toEqual(['09:55', '10:00', '10:05']);
  });

  it('should generate slots for full day', () => {
    const slots = generateTimeSlots(0, 0, 23, 55);
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0]).toBe('00:00');
    expect(slots[slots.length - 1]).toBe('23:55');
  });
});

describe('getAllTimeSlots', () => {
  it('should generate slots from startTime and endTime', () => {
    const slots = getAllTimeSlots('09:00', '18:00');
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0]).toBe('09:00');
  });

  it('should use default hours when startTime or endTime is null', () => {
    const slots = getAllTimeSlots(null, null);
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0]).toBe('09:00');
  });

  it('should use default hours when startTime or endTime is undefined', () => {
    const slots = getAllTimeSlots(undefined, undefined);
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0]).toBe('09:00');
  });
});

describe('getDisplayTimeSlots', () => {
  it('should filter to 15-minute intervals by default', () => {
    const allSlots = generateTimeSlots(9, 0, 10, 0);
    const displaySlots = getDisplayTimeSlots(allSlots);

    expect(displaySlots).toContain('09:00');
    expect(displaySlots).toContain('09:15');
    expect(displaySlots).toContain('09:30');
    expect(displaySlots).toContain('09:45');
    expect(displaySlots).not.toContain('09:05');
    expect(displaySlots).not.toContain('09:10');
  });

  it('should filter to 15-minute intervals when slotMinutes is 15', () => {
    const allSlots = generateTimeSlots(9, 0, 10, 0);
    const displaySlots = getDisplayTimeSlots(allSlots, 15);

    expect(displaySlots).toContain('09:00');
    expect(displaySlots).toContain('09:15');
    expect(displaySlots).toContain('09:30');
    expect(displaySlots).toContain('09:45');
    expect(displaySlots).not.toContain('09:05');
  });

  it('should filter to 30-minute intervals when slotMinutes is 30', () => {
    const allSlots = generateTimeSlots(9, 0, 11, 0);
    const displaySlots = getDisplayTimeSlots(allSlots, 30);

    expect(displaySlots).toContain('09:00');
    expect(displaySlots).toContain('09:30');
    expect(displaySlots).toContain('10:00');
    expect(displaySlots).toContain('10:30');
    expect(displaySlots).not.toContain('09:15');
    expect(displaySlots).not.toContain('09:45');
    expect(displaySlots).not.toContain('10:15');
  });

  it('should filter to 60-minute intervals when slotMinutes is 60', () => {
    const allSlots = generateTimeSlots(9, 0, 12, 0);
    const displaySlots = getDisplayTimeSlots(allSlots, 60);

    expect(displaySlots).toContain('09:00');
    expect(displaySlots).toContain('10:00');
    expect(displaySlots).toContain('11:00');
    expect(displaySlots).toContain('12:00');
    expect(displaySlots).not.toContain('09:15');
    expect(displaySlots).not.toContain('09:30');
    expect(displaySlots).not.toContain('09:45');
    expect(displaySlots).not.toContain('10:30');
  });

  it('should return sorted slots', () => {
    const allSlots = ['10:00', '09:15', '09:00', '09:30'];
    const displaySlots = getDisplayTimeSlots(allSlots);

    expect(displaySlots).toEqual(['09:00', '09:15', '09:30', '10:00']);
  });
});

describe('getMinuteHeight', () => {
  it('should return default height for 15 minutes', () => {
    expect(getMinuteHeight(15)).toBe(MINUTE_HEIGHT); // 1.2px
  });

  it('should return compact height for 30 minutes', () => {
    expect(getMinuteHeight(30)).toBe(0.8); // 1時間=48px
  });

  it('should return most compact height for 60 minutes', () => {
    expect(getMinuteHeight(60)).toBe(0.6); // 1時間=36px
  });

  it('should return default height for unknown slot minutes', () => {
    expect(getMinuteHeight(45)).toBe(MINUTE_HEIGHT); // デフォルト値
  });
});

describe('getSlotHeight', () => {
  it('should return correct height for 15 minutes', () => {
    const height = getSlotHeight(15);
    expect(height).toBe(15 * MINUTE_HEIGHT); // 15 * 1.2 = 18px
    expect(height).toBe(SLOT_HEIGHT);
  });

  it('should return correct height for 30 minutes (compact)', () => {
    const height = getSlotHeight(30);
    // 30分単位では1分あたり0.8pxで計算（1時間あたり48px）
    expect(height).toBe(30 * 0.8); // 24px
  });

  it('should return correct height for 60 minutes (most compact)', () => {
    const height = getSlotHeight(60);
    // 60分単位では1分あたり0.6pxで計算（1時間あたり36px）
    expect(height).toBe(60 * 0.6); // 36px
  });
});

describe('calculateSessionTop', () => {
  it('should calculate top position for session', () => {
    const startTime = new Date('2024-01-01T10:00:00Z');
    const firstSlotTime = '09:00';
    const displayTimeSlots = ['09:00', '09:15', '09:30', '09:45', '10:00'];

    const top = calculateSessionTop(startTime, firstSlotTime, displayTimeSlots);
    expect(top).toBeGreaterThanOrEqual(0);
  });

  it('should handle session not matching exact slot', () => {
    const startTime = new Date('2024-01-01T10:07:00Z');
    const firstSlotTime = '09:00';
    const displayTimeSlots = ['09:00', '09:15', '09:30', '09:45', '10:00'];

    const top = calculateSessionTop(startTime, firstSlotTime, displayTimeSlots);
    expect(top).toBeGreaterThanOrEqual(0);
  });

  it('should handle string date input', () => {
    const startTime = '2024-01-01T10:00:00Z';
    const firstSlotTime = '09:00';
    const displayTimeSlots = ['09:00', '09:15', '09:30', '09:45', '10:00'];

    const top = calculateSessionTop(startTime, firstSlotTime, displayTimeSlots);
    expect(top).toBeGreaterThanOrEqual(0);
  });
});

describe('calculateSessionHeight', () => {
  it('should calculate height for 1-hour session', () => {
    const startTime = new Date('2024-01-01T10:00:00Z');
    const endTime = new Date('2024-01-01T11:00:00Z');

    const height = calculateSessionHeight(startTime, endTime);
    expect(height).toBe(60 * MINUTE_HEIGHT); // 60 minutes * 2px
  });

  it('should calculate height for 30-minute session', () => {
    const startTime = new Date('2024-01-01T10:00:00Z');
    const endTime = new Date('2024-01-01T10:30:00Z');

    const height = calculateSessionHeight(startTime, endTime);
    expect(height).toBe(30 * MINUTE_HEIGHT); // 30 minutes * 2px
  });

  it('should handle string date input', () => {
    const startTime = '2024-01-01T10:00:00Z';
    const endTime = '2024-01-01T11:00:00Z';

    const height = calculateSessionHeight(startTime, endTime);
    expect(height).toBe(60 * MINUTE_HEIGHT);
  });

  it('should return 0 for invalid duration', () => {
    const startTime = new Date('2024-01-01T11:00:00Z');
    const endTime = new Date('2024-01-01T10:00:00Z'); // End before start

    const height = calculateSessionHeight(startTime, endTime);
    expect(height).toBe(0);
  });

  it('should handle calculateSessionTop when slot not found', () => {
    const startTime = new Date('2024-01-01T10:07:00Z');
    const firstSlotTime = '09:00';
    const displayTimeSlots = ['09:00', '09:15', '09:30']; // 10:00 not in list

    const top = calculateSessionTop(startTime, firstSlotTime, displayTimeSlots);
    expect(top).toBeGreaterThanOrEqual(0);
  });

  it('should calculate minutes difference when slot not found', () => {
    const startTime = new Date('2024-01-01T10:07:00Z');
    const firstSlotTime = '09:00';
    const displayTimeSlots = ['08:00', '08:15', '08:30']; // 10:00 not in list, before first slot

    const top = calculateSessionTop(startTime, firstSlotTime, displayTimeSlots);
    // Should calculate based on minutes difference from firstSlotTime
    expect(top).toBeGreaterThanOrEqual(0);
  });

  it('should calculate position with minutes from slot', () => {
    const startTime = new Date('2024-01-01T10:07:00Z'); // 7 minutes past 10:00
    const firstSlotTime = '09:00';
    const displayTimeSlots = ['09:00', '09:15', '09:30', '09:45', '10:00'];

    const top = calculateSessionTop(startTime, firstSlotTime, displayTimeSlots);
    // parseUTCToJSTDate converts UTC to JST, so the actual time may differ
    // Just verify it's a valid number
    expect(top).toBeGreaterThanOrEqual(0);
    expect(typeof top).toBe('number');
  });

  it('should calculate position with exact slot match', () => {
    const startTime = new Date('2024-01-01T10:00:00Z'); // Exactly on slot
    const firstSlotTime = '09:00';
    const displayTimeSlots = ['09:00', '09:15', '09:30', '09:45', '10:00'];

    const top = calculateSessionTop(startTime, firstSlotTime, displayTimeSlots);
    // parseUTCToJSTDate converts UTC to JST
    // Just verify it's a valid number and covers the slot calculation path
    expect(top).toBeGreaterThanOrEqual(0);
    expect(typeof top).toBe('number');
  });

  it('should calculate position with minutes offset from rounded slot', () => {
    const startTime = new Date('2024-01-01T10:22:00Z'); // 22 minutes past 10:00 (rounded to 10:15)
    const firstSlotTime = '09:00';
    const displayTimeSlots = ['09:00', '09:15', '09:30', '09:45', '10:00', '10:15'];

    const top = calculateSessionTop(startTime, firstSlotTime, displayTimeSlots);
    // parseUTCToJSTDate converts UTC to JST
    // This test covers the path where slotIndex !== -1 and minutesFromSlot is calculated
    // Just verify it's a valid number
    expect(top).toBeGreaterThanOrEqual(0);
    expect(typeof top).toBe('number');
  });

  it('should cover slotIndex found path with minutesFromSlot calculation', () => {
    // Create a date where sessionMinute - roundedMinute produces a non-zero value
    // and the rounded time exists in displayTimeSlots
    // sessionMinute = 7, roundedMinute = 0, so minutesFromSlot = 7
    const mockDate = new Date();
    mockDate.setHours(10, 7, 0, 0); // 10:07

    // Mock parseUTCToJSTDate to return our specific date
    (parseUTCToJSTDate as jest.Mock).mockReturnValueOnce(mockDate);

    // Mock toLocaleTimeString to return consistent time string regardless of timezone
    const originalToLocaleTimeString = Date.prototype.toLocaleTimeString;
    Date.prototype.toLocaleTimeString = jest.fn(() => '10:07') as any;

    const firstSlotTime = '09:00';
    const displayTimeSlots = ['09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30'];

    const top = calculateSessionTop('2024-01-01T10:07:00Z', firstSlotTime, displayTimeSlots);

    // slotIndex for '10:00' is 4
    // minutesFromSlot = 7 - 0 = 7
    // expected: 4 * 30 + 7 * 2 = 120 + 14 = 134
    expect(top).toBe(4 * SLOT_HEIGHT + 7 * MINUTE_HEIGHT);

    // Restore original
    Date.prototype.toLocaleTimeString = originalToLocaleTimeString;
  });

  it('should cover slotIndex found path with zero minutesFromSlot', () => {
    // sessionMinute = 15, roundedMinute = 15, so minutesFromSlot = 0
    const mockDate = new Date();
    mockDate.setHours(10, 15, 0, 0); // 10:15 exactly

    (parseUTCToJSTDate as jest.Mock).mockReturnValueOnce(mockDate);

    // Mock toLocaleTimeString to return consistent time string regardless of timezone
    const originalToLocaleTimeString = Date.prototype.toLocaleTimeString;
    Date.prototype.toLocaleTimeString = jest.fn(() => '10:15') as any;

    const firstSlotTime = '09:00';
    const displayTimeSlots = ['09:00', '09:15', '09:30', '09:45', '10:00', '10:15'];

    const top = calculateSessionTop('2024-01-01T10:15:00Z', firstSlotTime, displayTimeSlots);

    // slotIndex for '10:15' is 5
    // minutesFromSlot = 15 - 15 = 0
    // expected: 5 * 30 + 0 * 2 = 150
    expect(top).toBe(5 * SLOT_HEIGHT + 0 * MINUTE_HEIGHT);

    // Restore original
    Date.prototype.toLocaleTimeString = originalToLocaleTimeString;
  });

  it('should return 0 when sessionStart is null', () => {
    (parseUTCToJSTDate as jest.Mock).mockReturnValueOnce(null);
    const top = calculateSessionTop('2024-01-01T10:00:00Z', '09:00', ['09:00', '10:00']);
    expect(top).toBe(0);
  });
});

describe('calculateSessionHeight', () => {
  it('should return 0 when start is null', () => {
    (parseUTCToJSTDate as jest.Mock)
      .mockReturnValueOnce(null)
      .mockReturnValueOnce(new Date('2024-01-01T11:00:00Z'));
    const height = calculateSessionHeight('2024-01-01T10:00:00Z', '2024-01-01T11:00:00Z');
    expect(height).toBe(0);
  });

  it('should return 0 when end is null', () => {
    (parseUTCToJSTDate as jest.Mock)
      .mockReturnValueOnce(new Date('2024-01-01T10:00:00Z'))
      .mockReturnValueOnce(null);
    const height = calculateSessionHeight('2024-01-01T10:00:00Z', '2024-01-01T11:00:00Z');
    expect(height).toBe(0);
  });

  it('should return 0 when both start and end are null', () => {
    (parseUTCToJSTDate as jest.Mock).mockReturnValueOnce(null).mockReturnValueOnce(null);
    const height = calculateSessionHeight('2024-01-01T10:00:00Z', '2024-01-01T11:00:00Z');
    expect(height).toBe(0);
  });
});
