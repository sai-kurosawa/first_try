import {
  loginSchema,
  registerSchema,
  passwordResetRequestSchema,
  passwordResetConfirmSchema,
} from './schemas';

describe('schemas', () => {
  describe('loginSchema', () => {
    it('should validate correct login data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'password123',
      };
      expect(() => loginSchema.parse(validData)).not.toThrow();
    });

    it('should reject invalid email', () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'password123',
      };
      expect(() => loginSchema.parse(invalidData)).toThrow();
    });

    it('should reject empty password', () => {
      const invalidData = {
        email: 'test@example.com',
        password: '',
      };
      expect(() => loginSchema.parse(invalidData)).toThrow();
    });
  });

  describe('registerSchema', () => {
    it('should validate correct register data', () => {
      const validData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      };
      expect(() => registerSchema.parse(validData)).not.toThrow();
    });

    it('should reject password less than 8 characters', () => {
      const invalidData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'short',
        confirmPassword: 'short',
      };
      expect(() => registerSchema.parse(invalidData)).toThrow();
    });

    it('should reject when passwords do not match', () => {
      const invalidData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        confirmPassword: 'different',
      };
      expect(() => registerSchema.parse(invalidData)).toThrow('パスワードが一致しません');
    });
  });

  describe('passwordResetRequestSchema', () => {
    it('should validate correct password reset request data', () => {
      const validData = {
        email: 'test@example.com',
      };
      expect(() => passwordResetRequestSchema.parse(validData)).not.toThrow();
    });

    it('should reject invalid email', () => {
      const invalidData = {
        email: 'invalid-email',
      };
      expect(() => passwordResetRequestSchema.parse(invalidData)).toThrow();
    });

    it('should reject empty email', () => {
      const invalidData = {
        email: '',
      };
      expect(() => passwordResetRequestSchema.parse(invalidData)).toThrow();
    });
  });

  describe('passwordResetConfirmSchema', () => {
    it('should validate correct password reset confirm data', () => {
      const validData = {
        token: 'valid-token-123',
        newPassword: 'newpassword123',
      };
      expect(() => passwordResetConfirmSchema.parse(validData)).not.toThrow();
    });

    it('should reject empty token', () => {
      const invalidData = {
        token: '',
        newPassword: 'newpassword123',
      };
      expect(() => passwordResetConfirmSchema.parse(invalidData)).toThrow();
    });

    it('should reject password less than 8 characters', () => {
      const invalidData = {
        token: 'valid-token-123',
        newPassword: 'short',
      };
      expect(() => passwordResetConfirmSchema.parse(invalidData)).toThrow();
    });

    it('should reject empty password', () => {
      const invalidData = {
        token: 'valid-token-123',
        newPassword: '',
      };
      expect(() => passwordResetConfirmSchema.parse(invalidData)).toThrow();
    });
  });
});
