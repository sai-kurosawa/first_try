import {
  employeeCreateSchema,
  employeeUpdateSchema,
  createEmployeeCreateFields,
  createEmployeeUpdateFields,
  employeeCreateFields,
  employeeUpdateFields,
} from './employee-utils';

describe('employeeCreateSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      name: '山田 太郎',
      email: 'yamada@example.com',
      password: 'password123',
    };
    const result = employeeCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if name is empty', () => {
    const invalidData = {
      name: '',
      email: 'yamada@example.com',
      password: 'password123',
    };
    const result = employeeCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('氏名は必須です');
    }
  });

  it('should fail if email is invalid', () => {
    const invalidData = {
      name: '山田 太郎',
      email: 'invalid-email',
      password: 'password123',
    };
    const result = employeeCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('正しいメールアドレスを入力してください');
    }
  });

  it('should fail if password is too short', () => {
    const invalidData = {
      name: '山田 太郎',
      email: 'yamada@example.com',
      password: '1234567', // Less than 8 characters
    };
    const result = employeeCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('パスワードは8文字以上で入力してください');
    }
  });

  it('should accept optional storeIds', () => {
    const validData = {
      name: '山田 太郎',
      email: 'yamada@example.com',
      password: 'password123',
      storeIds: ['store-1', 'store-2'],
    };
    const result = employeeCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

describe('employeeUpdateSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      name: '山田 太郎',
      email: 'yamada@example.com',
    };
    const result = employeeUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should allow password to be optional', () => {
    const validData = {
      name: '山田 太郎',
      email: 'yamada@example.com',
      // password is optional
    };
    const result = employeeUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if name is empty', () => {
    const invalidData = {
      name: '',
      email: 'yamada@example.com',
    };
    const result = employeeUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if email is invalid', () => {
    const invalidData = {
      name: '山田 太郎',
      email: 'invalid-email',
    };
    const result = employeeUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

describe('createEmployeeCreateFields', () => {
  it('should create fields with store options', () => {
    const stores = [
      { id: 'store-1', name: '店舗1' },
      { id: 'store-2', name: '店舗2' },
    ];
    const fields = createEmployeeCreateFields(stores);
    expect(fields.length).toBeGreaterThan(0);
    expect(fields.find((f) => f.name === 'name')).toBeDefined();
    expect(fields.find((f) => f.name === 'email')).toBeDefined();
    expect(fields.find((f) => f.name === 'password')).toBeDefined();
    expect(fields.find((f) => f.name === 'storeIds')).toBeDefined();
  });

  it('should have storeIds field with checkboxes type', () => {
    const stores = [
      { id: 'store-1', name: '店舗1' },
      { id: 'store-2', name: '店舗2' },
    ];
    const fields = createEmployeeCreateFields(stores);
    const storeIdsField = fields.find((f) => f.name === 'storeIds');
    expect(storeIdsField).toBeDefined();
    expect(storeIdsField?.type).toBe('checkboxes');
    expect(storeIdsField?.options).toBeDefined();
    expect(storeIdsField?.options).toHaveLength(2);
    expect(storeIdsField?.options?.[0]).toEqual({ value: 'store-1', label: '店舗1' });
    expect(storeIdsField?.options?.[1]).toEqual({ value: 'store-2', label: '店舗2' });
  });

  it('should have empty options when no stores', () => {
    const stores: any[] = [];
    const fields = createEmployeeCreateFields(stores);
    const storeIdsField = fields.find((f) => f.name === 'storeIds');
    expect(storeIdsField).toBeDefined();
    expect(storeIdsField?.type).toBe('checkboxes');
    expect(storeIdsField?.options).toBeDefined();
    expect(storeIdsField?.options).toHaveLength(0);
  });
});

describe('createEmployeeUpdateFields', () => {
  it('should create fields with store options', () => {
    const stores = [
      { id: 'store-1', name: '店舗1' },
      { id: 'store-2', name: '店舗2' },
    ];
    const fields = createEmployeeUpdateFields(stores);
    expect(fields.length).toBeGreaterThan(0);
    expect(fields.find((f) => f.name === 'name')).toBeDefined();
    expect(fields.find((f) => f.name === 'email')).toBeDefined();
    expect(fields.find((f) => f.name === 'password')).toBeDefined();
    expect(fields.find((f) => f.name === 'storeIds')).toBeDefined();
  });

  it('should have storeIds field with checkboxes type', () => {
    const stores = [
      { id: 'store-1', name: '店舗1' },
      { id: 'store-2', name: '店舗2' },
    ];
    const fields = createEmployeeUpdateFields(stores);
    const storeIdsField = fields.find((f) => f.name === 'storeIds');
    expect(storeIdsField).toBeDefined();
    expect(storeIdsField?.type).toBe('checkboxes');
    expect(storeIdsField?.options).toBeDefined();
    expect(storeIdsField?.options).toHaveLength(2);
  });
});

describe('employeeCreateFields', () => {
  it('should be defined correctly', () => {
    expect(employeeCreateFields.length).toBeGreaterThan(0);
    expect(employeeCreateFields.find((f) => f.name === 'name')).toBeDefined();
  });
});

describe('employeeUpdateFields', () => {
  it('should be defined correctly', () => {
    expect(employeeUpdateFields.length).toBeGreaterThan(0);
    expect(employeeUpdateFields.find((f) => f.name === 'name')).toBeDefined();
  });
});
