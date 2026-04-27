import { normalizeTimeToHHmm } from './time-utils';

describe('normalizeTimeToHHmm', () => {
  describe('invalid input (null)', () => {
    it('returns null when value is null', () => {
      expect(normalizeTimeToHHmm(null as any)).toBeNull();
    });
  });

  describe('invalid input (undefined)', () => {
    it('returns null when value is undefined', () => {
      expect(normalizeTimeToHHmm(undefined as any)).toBeNull();
    });
  });

  describe('invalid input (empty string)', () => {
    it('returns null when value is empty string', () => {
      expect(normalizeTimeToHHmm('')).toBeNull();
    });
  });

  describe('invalid input (non-string)', () => {
    it('returns null when value is a number', () => {
      expect(normalizeTimeToHHmm(123 as any)).toBeNull();
    });

    it('returns null when value is an object', () => {
      expect(normalizeTimeToHHmm({} as any)).toBeNull();
    });
  });

  describe('H:MM / HH:mm 形式（時:分）', () => {
    it('"9:30" を "09:30" に正規化する', () => {
      expect(normalizeTimeToHHmm('9:30')).toBe('09:30');
    });

    it('"9:5" を "09:05" に正規化する', () => {
      expect(normalizeTimeToHHmm('9:5')).toBe('09:05');
    });

    it('"9:0" を "09:00" に正規化する', () => {
      expect(normalizeTimeToHHmm('9:0')).toBe('09:00');
    });

    it('"09:30" はそのまま "09:30"', () => {
      expect(normalizeTimeToHHmm('09:30')).toBe('09:30');
    });

    it('"0:00" を "00:00" に正規化する', () => {
      expect(normalizeTimeToHHmm('0:00')).toBe('00:00');
    });

    it('"23:59" はそのまま "23:59"', () => {
      expect(normalizeTimeToHHmm('23:59')).toBe('23:59');
    });

    it('"1:23" を "01:23" に正規化する', () => {
      expect(normalizeTimeToHHmm('1:23')).toBe('01:23');
    });

    it('"12:00" はそのまま "12:00"', () => {
      expect(normalizeTimeToHHmm('12:00')).toBe('12:00');
    });

    it('"24:00" はそのまま "24:00"', () => {
      expect(normalizeTimeToHHmm('24:00')).toBe('24:00');
    });
  });

  describe('24:00 の略記', () => {
    it('"24:0" を "24:00" に正規化する', () => {
      expect(normalizeTimeToHHmm('24:0')).toBe('24:00');
    });

    it('"24:" を "24:00" に正規化する', () => {
      expect(normalizeTimeToHHmm('24:')).toBe('24:00');
    });
  });

  describe('"H:" のみの形式（時のみ）', () => {
    it('"9:" を "09:00" に正規化する', () => {
      expect(normalizeTimeToHHmm('9:')).toBe('09:00');
    });

    it('"0:" を "00:00" に正規化する', () => {
      expect(normalizeTimeToHHmm('0:')).toBe('00:00');
    });

    it('"23:" を "23:00" に正規化する', () => {
      expect(normalizeTimeToHHmm('23:')).toBe('23:00');
    });

    it('"00:" を "00:00" に正規化する', () => {
      expect(normalizeTimeToHHmm('00:')).toBe('00:00');
    });
  });

  describe('無効な形式で null を返す', () => {
    it('コロンがない "1" は null', () => {
      expect(normalizeTimeToHHmm('1')).toBeNull();
    });

    it('不正な時刻 "25:00" は null', () => {
      expect(normalizeTimeToHHmm('25:00')).toBeNull();
    });

    it('不正な分 "12:60" は null', () => {
      expect(normalizeTimeToHHmm('12:60')).toBeNull();
    });

    it('文字列 "abc" は null', () => {
      expect(normalizeTimeToHHmm('abc')).toBeNull();
    });

    it('"12:00:00" のように秒を含む形式は null', () => {
      expect(normalizeTimeToHHmm('12:00:00')).toBeNull();
    });

    it('"24:01" は null（24時は00分のみ）', () => {
      expect(normalizeTimeToHHmm('24:01')).toBeNull();
    });

    it('"24:30" は null', () => {
      expect(normalizeTimeToHHmm('24:30')).toBeNull();
    });
  });
});
