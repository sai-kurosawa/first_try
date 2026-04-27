import { getAdminPath, getLoginPath, getRegisterPath } from './routes';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  notFound: jest.fn(),
}));

describe('routes', () => {
  const organizationCode = 'org1';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAdminPath', () => {
    it('should return correct admin path', () => {
      const result = getAdminPath(organizationCode);
      expect(result).toBe(`/${organizationCode}/manage`);
    });
  });

  describe('getLoginPath', () => {
    it('should return correct login path', () => {
      const result = getLoginPath(organizationCode);
      expect(result).toBe(`/${organizationCode}/manage/login`);
    });
  });

  describe('getRegisterPath', () => {
    it('should return correct register path', () => {
      const result = getRegisterPath(organizationCode);
      expect(result).toBe(`/${organizationCode}/manage/register`);
    });
  });

  // validateAdminPath is deprecated and no-op now
});
