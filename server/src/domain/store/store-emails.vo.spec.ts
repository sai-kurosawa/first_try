import { StoreEmails } from './store-emails.vo';

describe('StoreEmails Value Object', () => {
  describe('create', () => {
    it('should create from valid email array', () => {
      const emails = StoreEmails.create(['test1@example.com', 'test2@example.com']);

      expect(emails.values).toEqual(['test1@example.com', 'test2@example.com']);
      expect(emails.length).toBe(2);
    });

    it('should create from single email array', () => {
      const emails = StoreEmails.create(['test@example.com']);

      expect(emails.values).toEqual(['test@example.com']);
      expect(emails.length).toBe(1);
    });

    it('should create empty from empty array', () => {
      const emails = StoreEmails.create([]);

      expect(emails.values).toEqual([]);
      expect(emails.length).toBe(0);
      expect(emails.isEmpty()).toBe(true);
    });

    it('should normalize emails to lowercase', () => {
      const emails = StoreEmails.create(['Test@Example.COM', 'UPPER@EXAMPLE.COM']);

      expect(emails.values).toEqual(['test@example.com', 'upper@example.com']);
    });

    it('should trim whitespace from emails', () => {
      const emails = StoreEmails.create(['  test@example.com  ', '  test2@example.com  ']);

      expect(emails.values).toEqual(['test@example.com', 'test2@example.com']);
    });

    it('should remove duplicate emails', () => {
      const emails = StoreEmails.create([
        'test@example.com',
        'test@example.com',
        'TEST@EXAMPLE.COM',
      ]);

      expect(emails.values).toEqual(['test@example.com']);
      expect(emails.length).toBe(1);
    });

    it('should skip empty strings in array', () => {
      const emails = StoreEmails.create(['test@example.com', '', '  ', 'test2@example.com']);

      expect(emails.values).toEqual(['test@example.com', 'test2@example.com']);
      expect(emails.length).toBe(2);
    });

    it('should throw error for invalid email format', () => {
      expect(() => StoreEmails.create(['invalid-email'])).toThrow('Invalid email format');
      expect(() => StoreEmails.create(['test@'])).toThrow('Invalid email format');
      expect(() => StoreEmails.create(['@example.com'])).toThrow('Invalid email format');
      expect(() => StoreEmails.create(['test@example'])).toThrow('Invalid email format');
    });

    it('should throw error when exceeding maximum 10 emails', () => {
      const emails = Array.from({ length: 11 }, (_, i) => `test${i}@example.com`);

      expect(() => StoreEmails.create(emails)).toThrow('Maximum 10 email addresses allowed');
    });

    it('should allow exactly 10 emails', () => {
      const emailArray = Array.from({ length: 10 }, (_, i) => `test${i}@example.com`);
      const emails = StoreEmails.create(emailArray);

      expect(emails.length).toBe(10);
    });

    it('should throw error for non-array input', () => {
      expect(() => StoreEmails.create('test@example.com' as any)).toThrow(
        'Emails must be an array',
      );
      expect(() => StoreEmails.create(null as any)).toThrow('Emails must be an array');
      expect(() => StoreEmails.create(undefined as any)).toThrow('Emails must be an array');
    });

    it('should throw error for non-string element', () => {
      expect(() => StoreEmails.create([123 as any])).toThrow('Each email must be a string');
      expect(() => StoreEmails.create([null as any])).toThrow('Each email must be a string');
    });

    it('should return frozen array', () => {
      const emails = StoreEmails.create(['test@example.com']);

      expect(Object.isFrozen(emails.values)).toBe(true);
    });
  });

  describe('fromCommaSeparated', () => {
    it('should create from comma-separated string', () => {
      const emails = StoreEmails.fromCommaSeparated('test1@example.com,test2@example.com');

      expect(emails).not.toBeNull();
      expect(emails!.values).toEqual(['test1@example.com', 'test2@example.com']);
    });

    it('should create from single email string', () => {
      const emails = StoreEmails.fromCommaSeparated('test@example.com');

      expect(emails).not.toBeNull();
      expect(emails!.values).toEqual(['test@example.com']);
    });

    it('should handle spaces around commas', () => {
      const emails = StoreEmails.fromCommaSeparated('test1@example.com , test2@example.com');

      expect(emails).not.toBeNull();
      expect(emails!.values).toEqual(['test1@example.com', 'test2@example.com']);
    });

    it('should return null for null input', () => {
      expect(StoreEmails.fromCommaSeparated(null)).toBeNull();
    });

    it('should return null for undefined input', () => {
      expect(StoreEmails.fromCommaSeparated(undefined)).toBeNull();
    });

    it('should return null for empty string', () => {
      expect(StoreEmails.fromCommaSeparated('')).toBeNull();
    });

    it('should return null for whitespace-only string', () => {
      expect(StoreEmails.fromCommaSeparated('   ')).toBeNull();
    });

    it('should filter out empty segments', () => {
      const emails = StoreEmails.fromCommaSeparated('test1@example.com,,test2@example.com,');

      expect(emails).not.toBeNull();
      expect(emails!.values).toEqual(['test1@example.com', 'test2@example.com']);
    });

    it('should return null when all segments are empty', () => {
      expect(StoreEmails.fromCommaSeparated(',,')).toBeNull();
      expect(StoreEmails.fromCommaSeparated(', , ,')).toBeNull();
    });
  });

  describe('toCommaSeparated', () => {
    it('should convert to comma-separated string', () => {
      const emails = StoreEmails.create(['test1@example.com', 'test2@example.com']);

      expect(emails.toCommaSeparated()).toBe('test1@example.com,test2@example.com');
    });

    it('should return single email without comma', () => {
      const emails = StoreEmails.create(['test@example.com']);

      expect(emails.toCommaSeparated()).toBe('test@example.com');
    });

    it('should return empty string for empty array', () => {
      const emails = StoreEmails.create([]);

      expect(emails.toCommaSeparated()).toBe('');
    });
  });

  describe('isEmpty', () => {
    it('should return true for empty array', () => {
      const emails = StoreEmails.create([]);

      expect(emails.isEmpty()).toBe(true);
    });

    it('should return false for non-empty array', () => {
      const emails = StoreEmails.create(['test@example.com']);

      expect(emails.isEmpty()).toBe(false);
    });
  });

  describe('equals', () => {
    it('should return true for same emails in same order', () => {
      const emails1 = StoreEmails.create(['test1@example.com', 'test2@example.com']);
      const emails2 = StoreEmails.create(['test1@example.com', 'test2@example.com']);

      expect(emails1.equals(emails2)).toBe(true);
    });

    it('should return false for different emails', () => {
      const emails1 = StoreEmails.create(['test1@example.com']);
      const emails2 = StoreEmails.create(['test2@example.com']);

      expect(emails1.equals(emails2)).toBe(false);
    });

    it('should return false for same emails in different order', () => {
      const emails1 = StoreEmails.create(['test1@example.com', 'test2@example.com']);
      const emails2 = StoreEmails.create(['test2@example.com', 'test1@example.com']);

      expect(emails1.equals(emails2)).toBe(false);
    });

    it('should return false for different lengths', () => {
      const emails1 = StoreEmails.create(['test1@example.com']);
      const emails2 = StoreEmails.create(['test1@example.com', 'test2@example.com']);

      expect(emails1.equals(emails2)).toBe(false);
    });

    it('should return true for two empty arrays', () => {
      const emails1 = StoreEmails.create([]);
      const emails2 = StoreEmails.create([]);

      expect(emails1.equals(emails2)).toBe(true);
    });
  });
});
