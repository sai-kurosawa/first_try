import {
  getUtmParamsFromUrl,
  getUtmParamsFromSearchParams,
  isManagePath,
  type UtmParams,
} from './utm';

describe('utm', () => {
  describe('getUtmParamsFromUrl', () => {
    it('should extract all UTM parameters from URLSearchParams', () => {
      const searchParams = new URLSearchParams({
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_campaign: 'summer_sale',
        utm_content: 'ad1',
        utm_term: 'keyword',
      });

      const result = getUtmParamsFromUrl(searchParams);

      expect(result).toEqual({
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_campaign: 'summer_sale',
        utm_content: 'ad1',
        utm_term: 'keyword',
      });
    });

    it('should extract partial UTM parameters', () => {
      const searchParams = new URLSearchParams({
        utm_source: 'facebook',
        utm_medium: 'social',
      });

      const result = getUtmParamsFromUrl(searchParams);

      expect(result).toEqual({
        utm_source: 'facebook',
        utm_medium: 'social',
      });
    });

    it('should return empty object when no UTM parameters exist', () => {
      const searchParams = new URLSearchParams({
        other_param: 'value',
      });

      const result = getUtmParamsFromUrl(searchParams);

      expect(result).toEqual({});
    });

    it('should return empty object for empty URLSearchParams', () => {
      const searchParams = new URLSearchParams();

      const result = getUtmParamsFromUrl(searchParams);

      expect(result).toEqual({});
    });

    it('should ignore non-UTM parameters', () => {
      const searchParams = new URLSearchParams({
        utm_source: 'google',
        other_param: 'value',
        another_param: 'test',
      });

      const result = getUtmParamsFromUrl(searchParams);

      expect(result).toEqual({
        utm_source: 'google',
      });
      expect(result).not.toHaveProperty('other_param');
      expect(result).not.toHaveProperty('another_param');
    });

    it('should handle empty string values', () => {
      const searchParams = new URLSearchParams({
        utm_source: '',
        utm_medium: 'cpc',
      });

      const result = getUtmParamsFromUrl(searchParams);

      expect(result).toEqual({
        utm_medium: 'cpc',
      });
      expect(result).not.toHaveProperty('utm_source');
    });
  });

  describe('getUtmParamsFromSearchParams', () => {
    it('should call getUtmParamsFromUrl with the same parameters', () => {
      const searchParams = new URLSearchParams({
        utm_source: 'google',
        utm_medium: 'cpc',
      });

      const result = getUtmParamsFromSearchParams(searchParams);

      expect(result).toEqual({
        utm_source: 'google',
        utm_medium: 'cpc',
      });
    });

    it('should return the same result as getUtmParamsFromUrl', () => {
      const searchParams = new URLSearchParams({
        utm_campaign: 'test',
      });

      const result1 = getUtmParamsFromSearchParams(searchParams);
      const result2 = getUtmParamsFromUrl(searchParams);

      expect(result1).toEqual(result2);
    });
  });

  describe('isManagePath', () => {
    it('should return true for manage path', () => {
      expect(isManagePath('/org1/manage')).toBe(true);
    });

    it('should return true for manage path with subpath', () => {
      expect(isManagePath('/org1/manage/reservations')).toBe(true);
      expect(isManagePath('/org1/manage/courses/new')).toBe(true);
    });

    it('should return false for non-manage path', () => {
      expect(isManagePath('/org1/schedule')).toBe(false);
      expect(isManagePath('/org1/stores')).toBe(false);
      expect(isManagePath('/org1/stores/store1/courses')).toBe(false);
    });

    it('should return false for root path', () => {
      expect(isManagePath('/')).toBe(false);
      expect(isManagePath('/org1')).toBe(false);
    });

    it('should return true when manage appears in the middle of path', () => {
      expect(isManagePath('/org1/manage/reservations/123')).toBe(true);
    });

    it('should return true when manage is part of another word (includes check)', () => {
      // Note: includes('/manage') will match 'management' as well
      expect(isManagePath('/org1/management')).toBe(true);
    });

    it('should handle empty string', () => {
      expect(isManagePath('')).toBe(false);
    });
  });
});
