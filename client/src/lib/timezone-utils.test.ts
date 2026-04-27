import {
  parseUTCToJSTDate,
  formatUTCDateTimeToJST,
  formatUTCDateToJST,
  utcToDateTimeLocal,
  datetimeLocalToUTC,
  splitUTCDateTime,
  splitUTCDateTimeToDate,
  combineDateTimeToUTC,
} from './timezone-utils';

describe('timezone-utils', () => {
  describe('parseUTCToJSTDate', () => {
    it('should parse UTC ISO string with Z suffix', () => {
      const isoString = '2024-01-01T10:00:00Z';
      const result = parseUTCToJSTDate(isoString);

      expect(result).toBeInstanceOf(Date);
      // parseUTCToJSTDateはUTC文字列をそのままDateオブジェクトに変換
      // Dateオブジェクトは内部的にUTCで保持されるが、toLocaleStringなどでJSTとして扱える
      expect(result?.getTime()).toBe(new Date('2024-01-01T10:00:00Z').getTime());
    });

    it('should parse ISO string without timezone', () => {
      const isoString = '2024-01-01T10:00:00';
      const result = parseUTCToJSTDate(isoString);

      expect(result).toBeInstanceOf(Date);
      // タイムゾーン情報がない場合も正しく処理される
      expect(result).toBeInstanceOf(Date);
    });

    it('should parse ISO string with timezone offset', () => {
      const isoString = '2024-01-01T10:00:00+09:00';
      const result = parseUTCToJSTDate(isoString);

      expect(result).toBeInstanceOf(Date);
      // タイムゾーンオフセット付きの文字列も正しく処理される
      expect(result?.getTime()).toBe(new Date('2024-01-01T10:00:00+09:00').getTime());
    });

    it('should parse ISO string with milliseconds', () => {
      const isoString = '2024-01-01T10:00:00.123Z';
      const result = parseUTCToJSTDate(isoString);

      expect(result).toBeInstanceOf(Date);
      // parseUTCToJSTDateはUTC文字列をそのままDateオブジェクトに変換
      expect(result?.getTime()).toBe(new Date('2024-01-01T10:00:00.123Z').getTime());
    });

    it('should parse ISO string with date only', () => {
      const isoString = '2024-01-01';
      const result = parseUTCToJSTDate(isoString);

      expect(result).toBeInstanceOf(Date);
      // 日付のみの場合も正しく処理される
      expect(result).toBeInstanceOf(Date);
    });

    it('should handle different dates correctly', () => {
      const isoString1 = '2024-12-25T15:30:00Z';
      const isoString2 = '2025-06-15T08:45:00Z';

      const result1 = parseUTCToJSTDate(isoString1);
      const result2 = parseUTCToJSTDate(isoString2);

      // parseUTCToJSTDateはUTC文字列をそのままDateオブジェクトに変換
      expect(result1?.getTime()).toBe(new Date('2024-12-25T15:30:00Z').getTime());
      expect(result2?.getTime()).toBe(new Date('2025-06-15T08:45:00Z').getTime());
      expect(result1?.getTime()).not.toBe(result2?.getTime());
    });

    it('should return a Date object that can be used with date-fns functions', () => {
      const isoString = '2024-01-01T10:00:00Z';
      const result = parseUTCToJSTDate(isoString);

      // date-fnsの関数と互換性があることを確認
      expect(result).toBeInstanceOf(Date);
      expect(typeof result?.getTime()).toBe('number');
      expect(typeof result?.getFullYear()).toBe('number');
      expect(typeof result?.getMonth()).toBe('number');
      expect(typeof result?.getDate()).toBe('number');
    });

    it('should return Date object as-is when Date is passed', () => {
      const date = new Date('2024-01-01T10:00:00Z');
      const result = parseUTCToJSTDate(date);

      // Dateオブジェクトが渡された場合はそのまま返される
      expect(result).toBe(date);
      expect(result).toBeInstanceOf(Date);
      expect(result?.getTime()).toBe(date.getTime());
    });

    it('should parse ISO string with +00:00 timezone offset', () => {
      const isoString = '2024-01-01T10:00:00+00:00';
      const result = parseUTCToJSTDate(isoString);

      expect(result).toBeInstanceOf(Date);
      // parseUTCToJSTDateはUTC文字列をそのままDateオブジェクトに変換
      expect(result?.getTime()).toBe(new Date('2024-01-01T10:00:00+00:00').getTime());
    });

    it('should parse ISO string with +00:00 timezone offset and milliseconds', () => {
      const isoString = '2024-01-01T10:00:00.456+00:00';
      const result = parseUTCToJSTDate(isoString);

      expect(result).toBeInstanceOf(Date);
      // parseUTCToJSTDateはUTC文字列をそのままDateオブジェクトに変換
      expect(result?.getTime()).toBe(new Date('2024-01-01T10:00:00.456+00:00').getTime());
    });

    it('should return null for null input', () => {
      const result = parseUTCToJSTDate(null);
      expect(result).toBeNull();
    });

    it('should return null for undefined input', () => {
      const result = parseUTCToJSTDate(undefined);
      expect(result).toBeNull();
    });

    it('should return null for invalid date string', () => {
      const result = parseUTCToJSTDate('invalid-date');
      expect(result).toBeNull();
    });

    it('should handle parseISO throwing an error', () => {
      // parseISOがエラーを投げるケースをテスト
      // 実際にはparseISOはエラーを投げずにInvalid Dateを返すが、
      // catchブロックをカバーするために、Dateコンストラクタをモック
      const originalDate = global.Date;
      global.Date = jest.fn(() => {
        throw new Error('Date construction error');
      }) as any;

      const result = parseUTCToJSTDate('2024-01-01T10:00:00Z');
      expect(result).toBeNull();

      // 元に戻す
      global.Date = originalDate;
    });
  });

  describe('formatUTCDateTimeToJST', () => {
    it('should format UTC ISO string to JST date-time string', () => {
      const isoString = '2024-01-01T01:00:00.000Z';
      const result = formatUTCDateTimeToJST(isoString);
      // JSTで表示される（UTC+9時間）、年は下2桁
      expect(result).toMatch(/\d{2}\/\d{2}\/\d{2}/);
      expect(result).toMatch(/\d{2}:\d{2}/);
    });

    it('should handle Date object input', () => {
      const date = new Date('2024-01-01T01:00:00.000Z');
      const result = formatUTCDateTimeToJST(date);
      expect(result).toMatch(/\d{2}\/\d{2}\/\d{2}/);
      expect(result).toMatch(/\d{2}:\d{2}/);
    });

    it('should return "-" for null input', () => {
      const result = formatUTCDateTimeToJST(null);
      expect(result).toBe('-');
    });

    it('should return "-" for undefined input', () => {
      const result = formatUTCDateTimeToJST(undefined);
      expect(result).toBe('-');
    });

    it('should return "-" for invalid date string', () => {
      const result = formatUTCDateTimeToJST('invalid-date');
      expect(result).toBe('-');
    });

    it('should return "-" for invalid Date object', () => {
      const invalidDate = new Date('invalid');
      const result = formatUTCDateTimeToJST(invalidDate);
      expect(result).toBe('-');
    });

    it('should handle parseISO throwing an error', () => {
      // parseISOがエラーを投げるケースをテスト
      // toLocaleStringがエラーを投げるケースをシミュレート
      const mockDate = new Date('2024-01-01T10:00:00Z');
      const originalToLocaleString = Date.prototype.toLocaleString;
      Date.prototype.toLocaleString = jest.fn(() => {
        throw new Error('Locale error');
      });

      const result = formatUTCDateTimeToJST(mockDate);
      expect(result).toBe('-');

      // 元に戻す
      Date.prototype.toLocaleString = originalToLocaleString;
    });
  });

  describe('formatUTCDateToJST', () => {
    it('should format UTC ISO string to JST date string', () => {
      const isoString = '2024-01-01T01:00:00.000Z';
      const result = formatUTCDateToJST(isoString);
      // 年は下2桁、月日は2桁ゼロ埋め
      expect(result).toMatch(/\d{2}\/\d{2}\/\d{2}/);
    });

    it('should handle Date object input', () => {
      const date = new Date('2024-01-01T01:00:00.000Z');
      const result = formatUTCDateToJST(date);
      // 年は下2桁、月日は2桁ゼロ埋め
      expect(result).toMatch(/\d{2}\/\d{2}\/\d{2}/);
    });

    it('should return "-" for null input', () => {
      const result = formatUTCDateToJST(null);
      expect(result).toBe('-');
    });

    it('should return "-" for undefined input', () => {
      const result = formatUTCDateToJST(undefined);
      expect(result).toBe('-');
    });

    it('should return "-" for invalid date string', () => {
      const result = formatUTCDateToJST('invalid-date');
      expect(result).toBe('-');
    });

    it('should return "-" for invalid Date object', () => {
      const invalidDate = new Date('invalid');
      const result = formatUTCDateToJST(invalidDate);
      expect(result).toBe('-');
    });

    it('should handle parseISO throwing an error', () => {
      // toLocaleDateStringがエラーを投げるケースをシミュレート
      const mockDate = new Date('2024-01-01T10:00:00Z');
      const originalToLocaleDateString = Date.prototype.toLocaleDateString;
      Date.prototype.toLocaleDateString = jest.fn(() => {
        throw new Error('Locale error');
      });

      const result = formatUTCDateToJST(mockDate);
      expect(result).toBe('-');

      // 元に戻す
      Date.prototype.toLocaleDateString = originalToLocaleDateString;
    });
  });

  describe('utcToDateTimeLocal', () => {
    it('should convert UTC ISO string to datetime-local format in JST', () => {
      const utcISO = '2024-01-01T01:00:00.000Z';
      const result = utcToDateTimeLocal(utcISO);
      // JSTで表示される（UTC+9時間 = 10:00）
      expect(result).toMatch(/2024-01-01T10:00/);
    });

    it('should handle Date object input', () => {
      const date = new Date('2024-01-01T01:00:00.000Z');
      const result = utcToDateTimeLocal(date);
      expect(result).toMatch(/2024-01-01T10:00/);
    });

    it('should return empty string for null input', () => {
      const result = utcToDateTimeLocal(null);
      expect(result).toBe('');
    });

    it('should return empty string for undefined input', () => {
      const result = utcToDateTimeLocal(undefined);
      expect(result).toBe('');
    });

    it('should return empty string for invalid date string', () => {
      const result = utcToDateTimeLocal('invalid-date');
      expect(result).toBe('');
    });

    it('should return empty string for invalid Date object', () => {
      const invalidDate = new Date('invalid');
      const result = utcToDateTimeLocal(invalidDate);
      expect(result).toBe('');
    });

    it('should handle date at midnight UTC', () => {
      const utcISO = '2024-01-01T00:00:00.000Z';
      const result = utcToDateTimeLocal(utcISO);
      // JSTで9:00になる
      expect(result).toMatch(/2024-01-01T09:00/);
    });

    it('should handle parseISO throwing an error', () => {
      // Date.UTCやgetUTCFullYearなどがエラーを投げるケースをシミュレート
      const mockDate = new Date('2024-01-01T10:00:00Z');
      const originalGetUTCFullYear = Date.prototype.getUTCFullYear;
      Date.prototype.getUTCFullYear = jest.fn(() => {
        throw new Error('UTC error');
      });

      const result = utcToDateTimeLocal(mockDate);
      expect(result).toBe('');

      // 元に戻す
      Date.prototype.getUTCFullYear = originalGetUTCFullYear;
    });
  });

  describe('datetimeLocalToUTC', () => {
    it('should convert datetime-local string (JST) to UTC ISO string', () => {
      const datetimeLocal = '2024-01-01T10:00';
      const result = datetimeLocalToUTC(datetimeLocal);
      // JST 10:00 = UTC 01:00
      expect(result).toMatch(/2024-01-01T01:00:00/);
      expect(result).toContain('Z');
    });

    it('should return empty string for empty input', () => {
      const result = datetimeLocalToUTC('');
      expect(result).toBe('');
    });

    it('should return empty string for invalid format (no T)', () => {
      const result = datetimeLocalToUTC('2024-01-01');
      expect(result).toBe('');
    });

    it('should return empty string for invalid format (no date part)', () => {
      const result = datetimeLocalToUTC('T10:00');
      expect(result).toBe('');
    });

    it('should return empty string for invalid format (no time part)', () => {
      const result = datetimeLocalToUTC('2024-01-01T');
      expect(result).toBe('');
    });

    it('should handle date at midnight JST', () => {
      const datetimeLocal = '2024-01-01T00:00';
      const result = datetimeLocalToUTC(datetimeLocal);
      // JST 00:00 = UTC 15:00 (前日)
      expect(result).toMatch(/2023-12-31T15:00:00/);
    });

    it('should handle date at end of day JST', () => {
      const datetimeLocal = '2024-01-01T23:59';
      const result = datetimeLocalToUTC(datetimeLocal);
      // JST 23:59 = UTC 14:59
      expect(result).toMatch(/2024-01-01T14:59:00/);
    });

    it('should handle error in datetime parsing', () => {
      // splitやmapがエラーを投げるケースをテスト
      // 実際には発生しないが、catchブロックをカバーするために
      // 無効な形式の文字列を渡す
      const result = datetimeLocalToUTC('invalid-format');
      expect(result).toBe('');
    });

    it('should handle error in Date.UTC calculation', () => {
      // Date.UTCやtoISOStringがエラーを投げるケースをテスト
      const originalToISOString = Date.prototype.toISOString;
      Date.prototype.toISOString = jest.fn(() => {
        throw new Error('ISO string error');
      });

      const result = datetimeLocalToUTC('2024-01-01T10:00');
      expect(result).toBe('');

      // 元に戻す
      Date.prototype.toISOString = originalToISOString;
    });
  });

  describe('splitUTCDateTime', () => {
    it('should split UTC ISO string into date and time in JST', () => {
      const utcISO = '2024-01-01T01:00:00.000Z';
      const result = splitUTCDateTime(utcISO);

      expect(result).not.toBeNull();
      expect(result?.date).toBe('2024-01-01');
      expect(result?.time).toBe('10:00'); // JST = UTC+9
    });

    it('should handle Date object input', () => {
      const date = new Date('2024-01-01T01:00:00.000Z');
      const result = splitUTCDateTime(date);

      expect(result).not.toBeNull();
      expect(result?.date).toBe('2024-01-01');
      expect(result?.time).toBe('10:00');
    });

    it('should return null for null input', () => {
      const result = splitUTCDateTime(null);
      expect(result).toBeNull();
    });

    it('should return null for undefined input', () => {
      const result = splitUTCDateTime(undefined);
      expect(result).toBeNull();
    });

    it('should return null for invalid date string', () => {
      const result = splitUTCDateTime('invalid-date');
      expect(result).toBeNull();
    });

    it('should return null for invalid Date object', () => {
      const invalidDate = new Date('invalid');
      const result = splitUTCDateTime(invalidDate);
      expect(result).toBeNull();
    });

    it('should handle date at midnight UTC', () => {
      const utcISO = '2024-01-01T00:00:00.000Z';
      const result = splitUTCDateTime(utcISO);

      expect(result).not.toBeNull();
      expect(result?.date).toBe('2024-01-01');
      expect(result?.time).toBe('09:00'); // JST = UTC+9
    });

    it('should handle date at end of day UTC', () => {
      const utcISO = '2024-01-01T23:00:00.000Z';
      const result = splitUTCDateTime(utcISO);

      expect(result).not.toBeNull();
      expect(result?.date).toBe('2024-01-02'); // JST = UTC+9, so it's next day
      expect(result?.time).toBe('08:00');
    });

    it('should handle parseISO throwing an error', () => {
      // parseISOがエラーを投げるケースをテスト
      // 実際にはparseISOはエラーを投げずにInvalid Dateを返すが、
      // catchブロックをカバーするために、Dateコンストラクタをモック
      const originalParseISO = require('date-fns').parseISO;
      const mockParseISO = jest.fn(() => {
        throw new Error('Parse error');
      });
      jest.doMock('date-fns', () => ({
        ...jest.requireActual('date-fns'),
        parseISO: mockParseISO,
      }));

      // モジュールを再読み込み
      jest.resetModules();
      const { splitUTCDateTime: splitUTCDateTimeReloaded } = require('./timezone-utils');
      const result = splitUTCDateTimeReloaded('2024-01-01T01:00:00.000Z');
      expect(result).toBeNull();

      // 元に戻す
      jest.dontMock('date-fns');
      jest.resetModules();
    });
  });

  describe('splitUTCDateTimeToDate', () => {
    it('should split UTC ISO string into Date object and time in JST', () => {
      const utcISO = '2024-01-01T01:00:00.000Z';
      const result = splitUTCDateTimeToDate(utcISO);

      expect(result).not.toBeNull();
      expect(result?.date).toBeInstanceOf(Date);
      expect(result?.time).toBe('10:00'); // JST = UTC+9
    });

    it('should handle Date object input', () => {
      const date = new Date('2024-01-01T01:00:00.000Z');
      const result = splitUTCDateTimeToDate(date);

      expect(result).not.toBeNull();
      expect(result?.date).toBeInstanceOf(Date);
      expect(result?.time).toBe('10:00');
    });

    it('should return null for null input', () => {
      const result = splitUTCDateTimeToDate(null);
      expect(result).toBeNull();
    });

    it('should return null for undefined input', () => {
      const result = splitUTCDateTimeToDate(undefined);
      expect(result).toBeNull();
    });

    it('should return null for invalid date string', () => {
      const result = splitUTCDateTimeToDate('invalid-date');
      expect(result).toBeNull();
    });

    it('should return null for invalid Date object', () => {
      const invalidDate = new Date('invalid');
      const result = splitUTCDateTimeToDate(invalidDate);
      expect(result).toBeNull();
    });

    it('should handle date at midnight UTC', () => {
      const utcISO = '2024-01-01T00:00:00.000Z';
      const result = splitUTCDateTimeToDate(utcISO);

      expect(result).not.toBeNull();
      expect(result?.date).toBeInstanceOf(Date);
      expect(result?.time).toBe('09:00'); // JST = UTC+9
    });

    it('should handle date at end of day UTC', () => {
      const utcISO = '2024-01-01T23:00:00.000Z';
      const result = splitUTCDateTimeToDate(utcISO);

      expect(result).not.toBeNull();
      expect(result?.date).toBeInstanceOf(Date);
      expect(result?.time).toBe('08:00');
    });

    it('should handle parseISO throwing an error', () => {
      // parseISOがエラーを投げるケースをテスト
      // 実際にはparseISOはエラーを投げずにInvalid Dateを返すが、
      // catchブロックをカバーするために、Dateコンストラクタをモック
      const mockParseISO = jest.fn(() => {
        throw new Error('Parse error');
      });
      jest.doMock('date-fns', () => ({
        ...jest.requireActual('date-fns'),
        parseISO: mockParseISO,
      }));

      // モジュールを再読み込み
      jest.resetModules();
      const {
        splitUTCDateTimeToDate: splitUTCDateTimeToDateReloaded,
      } = require('./timezone-utils');
      const result = splitUTCDateTimeToDateReloaded('2024-01-01T01:00:00.000Z');
      expect(result).toBeNull();

      // 元に戻す
      jest.dontMock('date-fns');
      jest.resetModules();
    });
  });

  describe('combineDateTimeToUTC', () => {
    it('should combine date string and time string to UTC ISO string', () => {
      const date = '2024-01-01';
      const time = '10:00';
      const result = combineDateTimeToUTC(date, time);

      // JST 10:00 = UTC 01:00
      expect(result).toMatch(/2024-01-01T01:00:00/);
      expect(result).toContain('Z');
    });

    it('should combine Date object and time string to UTC ISO string', () => {
      const date = new Date('2024-01-01T00:00:00');
      const time = '10:00';
      const result = combineDateTimeToUTC(date, time);

      // JST 10:00 = UTC 01:00
      expect(result).toMatch(/2024-01-01T01:00:00/);
      expect(result).toContain('Z');
    });

    it('should return empty string for null date', () => {
      const result = combineDateTimeToUTC(null, '10:00');
      expect(result).toBe('');
    });

    it('should return empty string for empty time', () => {
      const result = combineDateTimeToUTC('2024-01-01', '');
      expect(result).toBe('');
    });

    it('should return empty string for invalid date string format', () => {
      const result = combineDateTimeToUTC('invalid-date', '10:00');
      expect(result).toBe('');
    });

    it('should return empty string for invalid time format', () => {
      const result = combineDateTimeToUTC('2024-01-01', 'invalid-time');
      expect(result).toBe('');
    });

    it('should handle date at midnight JST', () => {
      const date = '2024-01-01';
      const time = '00:00';
      const result = combineDateTimeToUTC(date, time);

      // JST 00:00 = UTC 15:00 (前日)
      expect(result).toMatch(/2023-12-31T15:00:00/);
      expect(result).toContain('Z');
    });

    it('should handle date at end of day JST', () => {
      const date = '2024-01-01';
      const time = '23:59';
      const result = combineDateTimeToUTC(date, time);

      // JST 23:59 = UTC 14:59
      expect(result).toMatch(/2024-01-01T14:59:00/);
      expect(result).toContain('Z');
    });

    it('should handle Date object with different dates', () => {
      const date1 = new Date('2024-12-25T00:00:00');
      const date2 = new Date('2025-06-15T00:00:00');
      const time = '10:00';

      const result1 = combineDateTimeToUTC(date1, time);
      const result2 = combineDateTimeToUTC(date2, time);

      expect(result1).toMatch(/2024-12-25T01:00:00/);
      expect(result2).toMatch(/2025-06-15T01:00:00/);
      expect(result1).not.toBe(result2);
    });

    it('should handle error in date parsing', () => {
      // DateオブジェクトのgetFullYearなどがエラーを投げるケースをテスト
      const mockDate = new Date('2024-01-01T00:00:00');
      const originalGetFullYear = Date.prototype.getFullYear;
      Date.prototype.getFullYear = jest.fn(() => {
        throw new Error('Date error');
      });

      const result = combineDateTimeToUTC(mockDate, '10:00');
      expect(result).toBe('');

      // 元に戻す
      Date.prototype.getFullYear = originalGetFullYear;
    });

    it('should handle error in time parsing', () => {
      const date = '2024-01-01';
      // splitがエラーを投げるケースをテスト
      const originalSplit = String.prototype.split;
      String.prototype.split = jest.fn(() => {
        throw new Error('Split error');
      });

      const result = combineDateTimeToUTC(date, '10:00');
      expect(result).toBe('');

      // 元に戻す
      String.prototype.split = originalSplit;
    });

    it('should handle error in Date construction', () => {
      const date = '2024-01-01';
      const time = '10:00';
      const originalDate = global.Date;
      global.Date = jest.fn(() => {
        throw new Error('Date construction error');
      }) as any;

      const result = combineDateTimeToUTC(date, time);
      expect(result).toBe('');

      // 元に戻す
      global.Date = originalDate;
    });

    it('should handle error in toISOString', () => {
      const date = '2024-01-01';
      const time = '10:00';
      const mockDate = new Date(2024, 0, 1, 10, 0, 0, 0);
      const originalToISOString = Date.prototype.toISOString;
      Date.prototype.toISOString = jest.fn(() => {
        throw new Error('ISO string error');
      });

      // Dateコンストラクタをモックして、toISOStringがエラーを投げるDateを返す
      const originalDateConstructor = global.Date;
      global.Date = jest.fn((...args: any[]) => {
        const date = new (originalDateConstructor as any)(...args);
        date.toISOString = () => {
          throw new Error('ISO string error');
        };
        return date;
      }) as any;

      const result = combineDateTimeToUTC(date, time);
      expect(result).toBe('');

      // 元に戻す
      global.Date = originalDateConstructor;
      Date.prototype.toISOString = originalToISOString;
    });
  });
});
