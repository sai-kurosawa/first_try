import { PasswordResetToken } from './password-reset-token.entity';

describe('PasswordResetToken', () => {
  const mockEmployeeId = 'employee-123';
  const mockOrganizationId = 'org-123';

  describe('create', () => {
    it('should create a password reset token with default expiration', () => {
      const token = PasswordResetToken.create({
        employeeId: mockEmployeeId,
        organizationId: mockOrganizationId,
      });

      expect(token.id).toBeDefined();
      expect(token.token).toBeDefined();
      expect(token.token.length).toBe(64); // 32 bytes = 64 hex characters
      expect(token.employeeId).toBe(mockEmployeeId);
      expect(token.expiresAt).toBeInstanceOf(Date);
      expect(token.createdAt).toBeInstanceOf(Date);
      expect(token.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    it('should create a token with custom expiration minutes', () => {
      const customMinutes = 30;
      const before = new Date();
      const token = PasswordResetToken.create({
        employeeId: mockEmployeeId,
        organizationId: mockOrganizationId,
        expirationMinutes: customMinutes,
      });
      const after = new Date();

      // Token should expire approximately 30 minutes from now
      const expectedMinExpiration = new Date(before);
      expectedMinExpiration.setMinutes(expectedMinExpiration.getMinutes() + customMinutes);

      const expectedMaxExpiration = new Date(after);
      expectedMaxExpiration.setMinutes(expectedMaxExpiration.getMinutes() + customMinutes + 1);

      expect(token.expiresAt.getTime()).toBeGreaterThanOrEqual(expectedMinExpiration.getTime());
      expect(token.expiresAt.getTime()).toBeLessThanOrEqual(expectedMaxExpiration.getTime());
    });

    it('should generate unique tokens for each call', () => {
      const token1 = PasswordResetToken.create({
        employeeId: mockEmployeeId,
        organizationId: mockOrganizationId,
      });
      const token2 = PasswordResetToken.create({
        employeeId: mockEmployeeId,
        organizationId: mockOrganizationId,
      });

      expect(token1.id).not.toBe(token2.id);
      expect(token1.token).not.toBe(token2.token);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a token from persisted data', () => {
      const props = {
        id: 'token-id-123',
        token: 'abc123def456',
        employeeId: mockEmployeeId,
        organizationId: mockOrganizationId,
        expiresAt: new Date('2025-01-01T00:00:00Z'),
        createdAt: new Date('2024-12-01T00:00:00Z'),
      };

      const token = PasswordResetToken.reconstitute(props);

      expect(token.id).toBe(props.id);
      expect(token.token).toBe(props.token);
      expect(token.employeeId).toBe(props.employeeId);
      expect(token.expiresAt).toEqual(props.expiresAt);
      expect(token.createdAt).toEqual(props.createdAt);
    });
  });

  describe('isExpired', () => {
    it('should return false for a non-expired token', () => {
      const token = PasswordResetToken.create({
        employeeId: mockEmployeeId,
        organizationId: mockOrganizationId,
      });

      expect(token.isExpired()).toBe(false);
    });

    it('should return true for an expired token', () => {
      const token = PasswordResetToken.reconstitute({
        id: 'token-id',
        token: 'abc123',
        employeeId: mockEmployeeId,
        organizationId: mockOrganizationId,
        expiresAt: new Date('2020-01-01T00:00:00Z'), // Past date
        createdAt: new Date('2020-01-01T00:00:00Z'),
      });

      expect(token.isExpired()).toBe(true);
    });
  });

  describe('isValid', () => {
    it('should return true for a non-expired token', () => {
      const token = PasswordResetToken.create({
        employeeId: mockEmployeeId,
        organizationId: mockOrganizationId,
      });

      expect(token.isValid()).toBe(true);
    });

    it('should return false for an expired token', () => {
      const token = PasswordResetToken.reconstitute({
        id: 'token-id',
        token: 'abc123',
        employeeId: mockEmployeeId,
        organizationId: mockOrganizationId,
        expiresAt: new Date('2020-01-01T00:00:00Z'), // Past date
        createdAt: new Date('2020-01-01T00:00:00Z'),
      });

      expect(token.isValid()).toBe(false);
    });
  });

  describe('getters', () => {
    it('should return all properties correctly', () => {
      const props = {
        id: 'test-id',
        token: 'test-token',
        employeeId: 'test-employee',
        organizationId: 'test-org',
        expiresAt: new Date('2025-06-01'),
        createdAt: new Date('2025-01-01'),
      };

      const token = PasswordResetToken.reconstitute(props);

      expect(token.id).toBe(props.id);
      expect(token.token).toBe(props.token);
      expect(token.employeeId).toBe(props.employeeId);
      expect(token.expiresAt).toBe(props.expiresAt);
      expect(token.createdAt).toBe(props.createdAt);
    });
  });
});
