import { Password } from './password.vo';

describe('Password Value Object', () => {
  describe('create', () => {
    it('should create a password from plain text', async () => {
      const password = await Password.create('password123');

      expect(password.value).toBeDefined();
      expect(password.value).not.toBe('password123');
      expect(password.value.length).toBeGreaterThan(20); // bcrypt hash length
    });

    it('should throw error for empty password', async () => {
      await expect(Password.create('')).rejects.toThrow('Password cannot be empty');
    });

    it('should throw error for password less than 8 characters', async () => {
      await expect(Password.create('1234567')).rejects.toThrow(
        'Password must be at least 8 characters',
      );
    });

    it('should accept password with exactly 8 characters', async () => {
      await expect(Password.create('12345678')).resolves.toBeDefined();
    });

    it('should accept long passwords', async () => {
      const longPassword = 'a'.repeat(100);
      await expect(Password.create(longPassword)).resolves.toBeDefined();
    });
  });

  describe('createFromHash', () => {
    it('should create password from existing hash', () => {
      const hash = '$2b$10$abcdefghijklmnopqrstuv';
      const password = Password.createFromHash(hash);

      expect(password.value).toBe(hash);
    });

    it('should throw error for empty hash', () => {
      expect(() => Password.createFromHash('')).toThrow('Password hash cannot be empty');
    });
  });

  describe('compare', () => {
    it('should return true for matching password', async () => {
      const plainPassword = 'password123';
      const password = await Password.create(plainPassword);

      const isMatch = await password.compare(plainPassword);

      expect(isMatch).toBe(true);
    });

    it('should return false for non-matching password', async () => {
      const password = await Password.create('password123');

      const isMatch = await password.compare('wrongpassword');

      expect(isMatch).toBe(false);
    });

    it('should handle special characters in password', async () => {
      const plainPassword = 'P@ssw0rd!#$%';
      const password = await Password.create(plainPassword);

      const isMatch = await password.compare(plainPassword);

      expect(isMatch).toBe(true);
    });
  });

  describe('hash consistency', () => {
    it('should generate different hashes for same password', async () => {
      const password1 = await Password.create('password123');
      const password2 = await Password.create('password123');

      expect(password1.value).not.toBe(password2.value);
    });

    it('should both hashes verify the same password', async () => {
      const plainPassword = 'password123';
      const password1 = await Password.create(plainPassword);
      const password2 = await Password.create(plainPassword);

      expect(await password1.compare(plainPassword)).toBe(true);
      expect(await password2.compare(plainPassword)).toBe(true);
    });
  });
});
