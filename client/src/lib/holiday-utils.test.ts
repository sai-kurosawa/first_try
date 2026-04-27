import { holidaySchema, holidayFields } from './holiday-utils';

describe('holidaySchema', () => {
  it('should validate correct data', () => {
    const validData = {
      name: '元日',
      storeId: 'store-1',
      date: new Date('2024-01-01'),
    };
    const result = holidaySchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if name is empty', () => {
    const invalidData = {
      name: '',
      storeId: 'store-1',
      date: new Date('2024-01-01'),
    };
    const result = holidaySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('祝日名を入力してください');
    }
  });

  it('should fail if name exceeds 255 characters', () => {
    const invalidData = {
      name: 'a'.repeat(256),
      storeId: 'store-1',
      date: new Date('2024-01-01'),
    };
    const result = holidaySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('祝日名は255文字以内で入力してください');
    }
  });

  it('should accept name with 255 characters', () => {
    const validData = {
      name: 'a'.repeat(255),
      storeId: 'store-1',
      date: new Date('2024-01-01'),
    };
    const result = holidaySchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if storeId is empty', () => {
    const invalidData = {
      name: '元日',
      storeId: '',
      date: new Date('2024-01-01'),
    };
    const result = holidaySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('店舗を選択してください');
    }
  });

  it('should fail if date is not a Date object', () => {
    const invalidData = {
      name: '元日',
      storeId: 'store-1',
      date: '2024-01-01', // string instead of Date
    };
    const result = holidaySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if date is null', () => {
    const invalidData = {
      name: '元日',
      storeId: 'store-1',
      date: null,
    };
    const result = holidaySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if date is undefined', () => {
    const invalidData = {
      name: '元日',
      storeId: 'store-1',
      // date is missing
    };
    const result = holidaySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should accept valid date', () => {
    const validData = {
      name: '元日',
      storeId: 'store-1',
      date: new Date('2024-12-31'),
    };
    const result = holidaySchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should accept any valid string for name', () => {
    const validData = {
      name: '建国記念の日',
      storeId: 'store-1',
      date: new Date('2024-02-11'),
    };
    const result = holidaySchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

describe('holidayFields', () => {
  it('should be defined correctly', () => {
    expect(holidayFields).toHaveLength(3);
    expect(holidayFields[0].name).toBe('name');
    expect(holidayFields[1].name).toBe('date');
    expect(holidayFields[2].name).toBe('storeId');
  });

  it('should have correct field properties', () => {
    const nameField = holidayFields.find((f) => f.name === 'name');
    expect(nameField).toBeDefined();
    expect(nameField?.label).toBe('祝日名 *');
    expect(nameField?.type).toBe('text');
    expect(nameField?.placeholder).toBe('祝日名を入力');
    expect(nameField?.description).toBe('祝日名を入力してください（例：元日、建国記念の日）');

    const dateField = holidayFields.find((f) => f.name === 'date');
    expect(dateField).toBeDefined();
    expect(dateField?.label).toBe('日付 *');
    expect(dateField?.type).toBe('datepicker');
    expect(dateField?.placeholder).toBe('日付を選択');
    expect(dateField?.description).toBe('祝日の日付を選択してください');

    const storeIdField = holidayFields.find((f) => f.name === 'storeId');
    expect(storeIdField).toBeDefined();
    expect(storeIdField?.label).toBe('店舗 *');
    expect(storeIdField?.type).toBe('select');
    expect(storeIdField?.placeholder).toBe('店舗を選択');
  });
});
