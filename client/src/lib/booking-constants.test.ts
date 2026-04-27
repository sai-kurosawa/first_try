import { REFERRAL_SOURCE_OPTIONS, PURPOSE_OPTIONS, GENDER_OPTIONS } from './booking-constants';

describe('booking-constants', () => {
  describe('REFERRAL_SOURCE_OPTIONS', () => {
    it('should contain expected options', () => {
      expect(REFERRAL_SOURCE_OPTIONS).toContain('Google検索');
      expect(REFERRAL_SOURCE_OPTIONS).toContain('その他');
      expect(REFERRAL_SOURCE_OPTIONS.length).toBe(14);
    });

    it('should be a readonly array', () => {
      expect(Array.isArray(REFERRAL_SOURCE_OPTIONS)).toBe(true);
    });
  });

  describe('PURPOSE_OPTIONS', () => {
    it('should contain expected options', () => {
      expect(PURPOSE_OPTIONS).toContain('ダイエット・減量');
      expect(PURPOSE_OPTIONS).toContain('その他');
      expect(PURPOSE_OPTIONS.length).toBe(13);
    });

    it('should be a readonly array', () => {
      expect(Array.isArray(PURPOSE_OPTIONS)).toBe(true);
    });
  });

  describe('GENDER_OPTIONS', () => {
    it('should contain male and female options', () => {
      expect(GENDER_OPTIONS).toEqual(['男性', '女性']);
      expect(GENDER_OPTIONS.length).toBe(2);
    });
  });
});
