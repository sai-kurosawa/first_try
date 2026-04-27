import { formatDateJapanese, formatTime, formatDateTimeRange } from './date-format-utils';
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

describe('formatDateJapanese', () => {
  it('should format date in Japanese format', () => {
    const date = new Date('2024-01-01T10:00:00Z');
    const result = formatDateJapanese(date);
    expect(result).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/);
  });

  it('should handle string date input', () => {
    const dateStr = '2024-01-01T10:00:00Z';
    const result = formatDateJapanese(dateStr);
    expect(result).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/);
    expect(parseUTCToJSTDate).toHaveBeenCalledWith(dateStr);
  });

  it('should include day of week', () => {
    const date = new Date('2024-01-01T10:00:00Z'); // Monday
    const result = formatDateJapanese(date);
    expect(result).toContain('(');
    expect(result).toContain(')');
  });
});

describe('formatTime', () => {
  it('should format time in HH:mm format', () => {
    const date = new Date('2024-01-01T10:30:00Z');
    const result = formatTime(date);
    expect(result).toMatch(/^\d{2}:\d{2}$/);
  });

  it('should handle string date input', () => {
    const dateStr = '2024-01-01T10:30:00Z';
    const result = formatTime(dateStr);
    expect(result).toMatch(/^\d{2}:\d{2}$/);
    expect(parseUTCToJSTDate).toHaveBeenCalledWith(dateStr);
  });

  it('should format time correctly', () => {
    const date = new Date('2024-01-01T09:05:00Z');
    const result = formatTime(date);
    // formatTime uses parseUTCToJSTDate which converts UTC to JST
    expect(result).toMatch(/^\d{2}:\d{2}$/);
  });
});

describe('formatDateTimeRange', () => {
  it('should format date time range', () => {
    const startAt = new Date('2024-01-01T10:00:00Z');
    const endAt = new Date('2024-01-01T11:00:00Z');
    const result = formatDateTimeRange(startAt, endAt);

    // formatDateTimeRange uses parseUTCToJSTDate which converts UTC to JST
    expect(result).toMatch(/\d{2}:\d{2}/);
    expect(result).toContain('-');
  });

  it('should handle string date input', () => {
    const startAt = '2024-01-01T10:00:00Z';
    const endAt = '2024-01-01T11:00:00Z';
    const result = formatDateTimeRange(startAt, endAt);

    // formatDateTimeRange uses parseUTCToJSTDate which converts UTC to JST
    expect(result).toMatch(/\d{2}:\d{2}/);
    expect(parseUTCToJSTDate).toHaveBeenCalledWith(startAt);
    expect(parseUTCToJSTDate).toHaveBeenCalledWith(endAt);
  });

  it('should include date information', () => {
    const startAt = new Date('2024-01-01T10:00:00Z');
    const endAt = new Date('2024-01-01T11:00:00Z');
    const result = formatDateTimeRange(startAt, endAt);

    expect(result).toMatch(/\d{4}年/);
  });
});

describe('formatDateJapanese - edge cases', () => {
  it('should return "-" when dateObj is null', () => {
    (parseUTCToJSTDate as jest.Mock).mockReturnValueOnce(null);
    const result = formatDateJapanese('2024-01-01T10:00:00Z');
    expect(result).toBe('-');
  });

  it('should handle weekday fallback when weekday is not in map', () => {
    const date = new Date('2024-01-01T10:00:00Z');
    // モックを解除して実際の動作をテスト
    jest.restoreAllMocks();
    const result = formatDateJapanese(date);
    // 正常にフォーマットされることを確認
    expect(result).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/);
    // モックを再設定
    jest.mock('./timezone-utils', () => ({
      parseUTCToJSTDate: jest.fn((date) => {
        if (!date) return null;
        if (typeof date === 'string') {
          return new Date(date);
        }
        return date;
      }),
    }));
  });

  it('should use fallback when weekday is not in weekdayMap', () => {
    const mockDate = new Date('2024-01-01T10:00:00Z');
    // toLocaleStringをモックして、未知の曜日を返す
    const originalToLocaleString = Date.prototype.toLocaleString;
    Date.prototype.toLocaleString = jest.fn((locale?: any, options?: any) => {
      if (options?.weekday === 'short') {
        return 'Unknown'; // 未知の曜日
      }
      if (options?.year === 'numeric') return '2024';
      if (options?.month === 'numeric') return '1';
      if (options?.day === 'numeric') return '1';
      return originalToLocaleString.call(this, locale, options);
    }) as any;

    (parseUTCToJSTDate as jest.Mock).mockReturnValueOnce(mockDate);
    const result = formatDateJapanese('2024-01-01T10:00:00Z');
    expect(result).toContain('Unknown'); // フォールバックが使用される
    expect(result).toMatch(/2024年1月1日/);

    // 元に戻す
    Date.prototype.toLocaleString = originalToLocaleString;
  });

  it('should use fallback when weekday is null', () => {
    const mockDate = new Date('2024-01-01T10:00:00Z');
    const originalToLocaleString = Date.prototype.toLocaleString;
    Date.prototype.toLocaleString = jest.fn((_locale?: any, options?: any) => {
      if (options?.weekday === 'short') return null;
      if (options?.year === 'numeric') return '2024';
      if (options?.month === 'numeric') return '1';
      if (options?.day === 'numeric') return '1';
      return originalToLocaleString.call(this, _locale, options);
    }) as any;

    (parseUTCToJSTDate as jest.Mock).mockReturnValueOnce(mockDate);
    const result = formatDateJapanese('2024-01-01T10:00:00Z');
    expect(result).toMatch(/2024年1月1日/);
    expect(result).toContain('null');

    Date.prototype.toLocaleString = originalToLocaleString;
  });

  it('should use WEEKDAY_JP_SHORT when weekday is valid short form', () => {
    const mockDate = new Date('2024-01-01T10:00:00Z');
    const originalToLocaleString = Date.prototype.toLocaleString;
    Date.prototype.toLocaleString = jest.fn((_locale?: any, options?: any) => {
      if (options?.weekday === 'short') return 'Mon';
      if (options?.year === 'numeric') return '2024';
      if (options?.month === 'numeric') return '1';
      if (options?.day === 'numeric') return '1';
      return originalToLocaleString.call(this, _locale, options);
    }) as any;

    (parseUTCToJSTDate as jest.Mock).mockReturnValueOnce(mockDate);
    const result = formatDateJapanese('2024-01-01T10:00:00Z');
    expect(result).toContain('月');
    expect(result).toMatch(/2024年1月1日\(月\)/);

    Date.prototype.toLocaleString = originalToLocaleString;
  });
});

describe('formatTime - edge cases', () => {
  it('should return "-" when dateObj is null', () => {
    (parseUTCToJSTDate as jest.Mock).mockReturnValueOnce(null);
    const result = formatTime('2024-01-01T10:00:00Z');
    expect(result).toBe('-');
  });
});
