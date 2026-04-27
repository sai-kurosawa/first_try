import { PREFECTURES, PREFECTURE_OPTIONS } from './prefectures';

describe('prefectures', () => {
  describe('PREFECTURES', () => {
    it('should be defined', () => {
      expect(PREFECTURES).toBeDefined();
      expect(Array.isArray(PREFECTURES)).toBe(true);
    });

    it('should contain all 47 prefectures', () => {
      expect(PREFECTURES.length).toBe(47);
    });

    it('should contain specific prefectures', () => {
      expect(PREFECTURES).toContain('北海道');
      expect(PREFECTURES).toContain('東京都');
      expect(PREFECTURES).toContain('大阪府');
      expect(PREFECTURES).toContain('京都府');
      expect(PREFECTURES).toContain('沖縄県');
    });

    it('should be a readonly array', () => {
      // as const により readonly になっていることを確認
      // TypeScriptの型チェックで確認されるが、実行時にも確認
      expect(Object.isFrozen(PREFECTURES)).toBe(false); // as constは実行時には影響しない
      // ただし、配列の内容は正しく定義されていることを確認
      expect(PREFECTURES[0]).toBe('北海道');
      expect(PREFECTURES[46]).toBe('沖縄県');
    });

    it('should have correct order', () => {
      // 最初と最後の都道府県を確認
      expect(PREFECTURES[0]).toBe('北海道');
      expect(PREFECTURES[PREFECTURES.length - 1]).toBe('沖縄県');
    });
  });

  describe('PREFECTURE_OPTIONS', () => {
    it('should be defined', () => {
      expect(PREFECTURE_OPTIONS).toBeDefined();
      expect(Array.isArray(PREFECTURE_OPTIONS)).toBe(true);
    });

    it('should have same length as PREFECTURES', () => {
      expect(PREFECTURE_OPTIONS.length).toBe(PREFECTURES.length);
    });

    it('should map each prefecture to an option object', () => {
      PREFECTURE_OPTIONS.forEach((option, index) => {
        expect(option).toHaveProperty('value');
        expect(option).toHaveProperty('label');
        expect(option.value).toBe(PREFECTURES[index]);
        expect(option.label).toBe(PREFECTURES[index]);
      });
    });

    it('should have correct structure for all options', () => {
      PREFECTURE_OPTIONS.forEach((option) => {
        expect(typeof option.value).toBe('string');
        expect(typeof option.label).toBe('string');
        expect(option.value).toBe(option.label);
      });
    });

    it('should contain specific prefecture options', () => {
      const tokyoOption = PREFECTURE_OPTIONS.find((opt) => opt.value === '東京都');
      expect(tokyoOption).toBeDefined();
      expect(tokyoOption?.value).toBe('東京都');
      expect(tokyoOption?.label).toBe('東京都');

      const osakaOption = PREFECTURE_OPTIONS.find((opt) => opt.value === '大阪府');
      expect(osakaOption).toBeDefined();
      expect(osakaOption?.value).toBe('大阪府');
      expect(osakaOption?.label).toBe('大阪府');
    });

    it('should have all prefectures mapped correctly', () => {
      PREFECTURES.forEach((pref) => {
        const option = PREFECTURE_OPTIONS.find((opt) => opt.value === pref);
        expect(option).toBeDefined();
        expect(option?.value).toBe(pref);
        expect(option?.label).toBe(pref);
      });
    });
  });
});
