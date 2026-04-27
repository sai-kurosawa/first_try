import {
  reservationCreateSchema,
  reservationUpdateSchema,
  reservationCreateFields,
  reservationUpdateFields,
  ReservationCreateFormData,
  ReservationUpdateFormData,
} from './reservation-utils';

describe('reservationCreateSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate correct data with selectedOptions', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
      selectedOptions: '{"key": "value"}',
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if sessionId is empty', () => {
    const invalidData = {
      sessionId: '',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
    };
    const result = reservationCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('予約枠IDは必須です');
    }
  });

  it('should fail if participantCount is less than 1', () => {
    const invalidData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 0,
    };
    const result = reservationCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('参加人数は1以上で入力してください');
    }
  });

  it('should fail if participantCount is negative', () => {
    const invalidData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: -1,
    };
    const result = reservationCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('参加人数は1以上で入力してください');
    }
  });

  it('should coerce string participantCount to number', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: '5',
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(typeof result.data.participantCount).toBe('number');
      expect(result.data.participantCount).toBe(5);
    }
  });

  it('should accept empty selectedOptions', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
      selectedOptions: '',
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should accept undefined selectedOptions', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if name is empty', () => {
    const invalidData = {
      sessionId: 'session-1',
      name: '',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
    };
    const result = reservationCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('名前は必須です');
    }
  });

  it('should fail if email is invalid', () => {
    const invalidData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'invalid-email',
      courseId: 'course-1',
      participantCount: 2,
    };
    const result = reservationCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('正しいメールアドレスを入力してください');
    }
  });

  it('should accept optional phone field', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
      phone: '090-1234-5678',
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('090-1234-5678');
    }
  });

  it('should accept optional notes field', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
      notes: 'Test notes',
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.notes).toBe('Test notes');
    }
  });

  it('should accept optional isOptIn field', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
      isOptIn: true,
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isOptIn).toBe(true);
    }
  });

  it('should accept optional courseId field', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      participantCount: 2,
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.courseId).toBeUndefined();
    }
  });

  it('should accept age field with valid number', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      participantCount: 1,
      age: 25,
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.age).toBe(25);
    }
  });

  it('should preprocess empty string age to undefined', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      participantCount: 1,
      age: '',
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.age).toBeUndefined();
    }
  });

  it('should preprocess null age to undefined', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      participantCount: 1,
      age: null,
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if age exceeds 120', () => {
    const invalidData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      participantCount: 1,
      age: 121,
    };
    const result = reservationCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if age is negative', () => {
    const invalidData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      participantCount: 1,
      age: -1,
    };
    const result = reservationCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should accept new optional fields (nameKana, gender, birthDate, referralSource, purpose)', () => {
    const validData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      participantCount: 1,
      nameKana: 'テストユーザー',
      gender: '男性',
      birthDate: new Date('1990-01-15'),
      referralSource: 'Google検索',
      purpose: 'ダイエット・減量',
    };
    const result = reservationCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.nameKana).toBe('テストユーザー');
      expect(result.data.gender).toBe('男性');
      expect(result.data.birthDate).toEqual(new Date('1990-01-15'));
      expect(result.data.referralSource).toBe('Google検索');
      expect(result.data.purpose).toBe('ダイエット・減量');
    }
  });
});

describe('reservationUpdateSchema', () => {
  it('should validate correct data with all fields', () => {
    const validData = {
      participantCount: 3,
      status: 'COMPLETED' as const,
      selectedOptions: '{"key": "value"}',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate correct data with only participantCount', () => {
    const validData = {
      participantCount: 3,
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate correct data with only status', () => {
    const validData = {
      status: 'COMPLETED' as const,
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate correct data with only selectedOptions', () => {
    const validData = {
      selectedOptions: '{"key": "value"}',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate empty object', () => {
    const validData = {};
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate all status values', () => {
    const statuses = ['NEW', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as const;
    statuses.forEach((status) => {
      const validData = { status };
      const result = reservationUpdateSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  it('should fail if status is invalid', () => {
    const invalidData = {
      status: 'INVALID_STATUS',
    };
    const result = reservationUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if participantCount is less than 1', () => {
    const invalidData = {
      participantCount: 0,
    };
    const result = reservationUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('参加人数は1以上で入力してください');
    }
  });

  it('should fail if participantCount is negative', () => {
    const invalidData = {
      participantCount: -1,
    };
    const result = reservationUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('参加人数は1以上で入力してください');
    }
  });

  it('should coerce string participantCount to number', () => {
    const validData = {
      participantCount: '4',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(typeof result.data.participantCount).toBe('number');
      expect(result.data.participantCount).toBe(4);
    }
  });

  it('should accept empty selectedOptions', () => {
    const validData = {
      selectedOptions: '',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should accept undefined selectedOptions', () => {
    const validData = {};
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.selectedOptions).toBeUndefined();
    }
  });

  it('should preprocess empty email string to undefined', () => {
    const validData = {
      email: '',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBeUndefined();
    }
  });

  it('should accept valid email string', () => {
    const validData = {
      email: 'test@example.com',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('test@example.com');
    }
  });

  it('should fail if email is invalid', () => {
    const invalidData = {
      email: 'invalid-email',
    };
    const result = reservationUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('正しいメールアドレスを入力してください');
    }
  });

  it('should validate name field', () => {
    const validData = {
      name: 'Test User',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Test User');
    }
  });

  it('should validate phone field', () => {
    const validData = {
      phone: '090-1234-5678',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('090-1234-5678');
    }
  });

  it('should validate notes field', () => {
    const validData = {
      notes: 'Test notes',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.notes).toBe('Test notes');
    }
  });

  it('should validate isOptIn field', () => {
    const validData = {
      isOptIn: true,
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isOptIn).toBe(true);
    }
  });

  it('should accept age field with valid number', () => {
    const validData = { age: 30 };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.age).toBe(30);
    }
  });

  it('should preprocess empty string age to undefined in update schema', () => {
    const validData = { age: '' };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.age).toBeUndefined();
    }
  });

  it('should preprocess null age to undefined in update schema', () => {
    const validData = { age: null };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if age exceeds 120 in update schema', () => {
    const invalidData = { age: 121 };
    const result = reservationUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should accept new optional fields in update schema', () => {
    const validData = {
      nameKana: 'テストユーザー',
      gender: '女性',
      birthDate: new Date('1985-06-20'),
      referralSource: 'Instagram',
      referralSourceOther: '',
      purpose: 'その他',
      purposeOther: 'リハビリ',
    };
    const result = reservationUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.nameKana).toBe('テストユーザー');
      expect(result.data.gender).toBe('女性');
      expect(result.data.birthDate).toEqual(new Date('1985-06-20'));
      expect(result.data.referralSource).toBe('Instagram');
      expect(result.data.purpose).toBe('その他');
      expect(result.data.purposeOther).toBe('リハビリ');
    }
  });
});

describe('reservationCreateFields', () => {
  it('should be defined correctly', () => {
    expect(reservationCreateFields.length).toBeGreaterThan(0);
    expect(reservationCreateFields.length).toBe(17);
  });

  it('should contain courseId field', () => {
    const field = reservationCreateFields.find((f) => f.name === 'courseId');
    expect(field).toBeDefined();
    expect(field?.label).toBe('メニュー');
    expect(field?.type).toBe('select');
    expect(field?.placeholder).toBe('メニューを選択');
    expect(field?.options).toEqual([]);
  });

  it('should contain sessionId field', () => {
    const field = reservationCreateFields.find((f) => f.name === 'sessionId');
    expect(field).toBeDefined();
    expect(field?.label).toBe('予約枠');
    expect(field?.type).toBe('select');
    expect(field?.placeholder).toBe('予約枠を選択');
    expect(field?.options).toEqual([]);
  });

  it('should contain name field', () => {
    const field = reservationCreateFields.find((f) => f.name === 'name');
    expect(field).toBeDefined();
    expect(field?.label).toBe('名前');
    expect(field?.type).toBe('text');
    expect(field?.placeholder).toBe('名前を入力');
  });

  it('should contain email field', () => {
    const field = reservationCreateFields.find((f) => f.name === 'email');
    expect(field).toBeDefined();
    expect(field?.label).toBe('メールアドレス');
    expect(field?.type).toBe('text');
    expect(field?.placeholder).toBe('メールアドレスを入力');
  });

  it('should contain phone field', () => {
    const field = reservationCreateFields.find((f) => f.name === 'phone');
    expect(field).toBeDefined();
    expect(field?.label).toBe('電話番号');
    expect(field?.type).toBe('text');
    expect(field?.placeholder).toBe('電話番号を入力');
  });

  it('should contain notes field', () => {
    const field = reservationCreateFields.find((f) => f.name === 'notes');
    expect(field).toBeDefined();
    expect(field?.label).toBe('備考');
    expect(field?.type).toBe('textarea');
    expect(field?.placeholder).toBe('備考を入力');
  });

  it('should contain isOptIn field', () => {
    const field = reservationCreateFields.find((f) => f.name === 'isOptIn');
    expect(field).toBeDefined();
    expect(field?.label).toBe('マーケティング同意');
    expect(field?.type).toBe('boolean');
  });

  it('should contain participantCount field', () => {
    const field = reservationCreateFields.find((f) => f.name === 'participantCount');
    expect(field).toBeDefined();
    expect(field?.label).toBe('参加人数');
    expect(field?.type).toBe('number');
    expect(field?.placeholder).toBe('1');
  });

  it('should contain selectedOptions field', () => {
    const field = reservationCreateFields.find((f) => f.name === 'selectedOptions');
    expect(field).toBeDefined();
    expect(field?.label).toBe('選択オプション（JSON形式）');
    expect(field?.type).toBe('textarea');
    expect(field?.placeholder).toBe('{"key": "value"}');
  });

  it('should contain new form fields', () => {
    const fieldNames = reservationCreateFields.map((f) => f.name);
    expect(fieldNames).toContain('nameKana');
    expect(fieldNames).toContain('gender');
    expect(fieldNames).toContain('birthDate');
    expect(fieldNames).toContain('referralSource');
    expect(fieldNames).toContain('referralSourceOther');
    expect(fieldNames).toContain('purpose');
    expect(fieldNames).toContain('purposeOther');
  });

  it('should contain all required fields', () => {
    const fieldNames = reservationCreateFields.map((f) => f.name);
    expect(fieldNames).toContain('courseId');
    expect(fieldNames).toContain('sessionId');
    expect(fieldNames).toContain('name');
    expect(fieldNames).toContain('email');
    expect(fieldNames).toContain('phone');
    expect(fieldNames).toContain('notes');
    expect(fieldNames).toContain('isOptIn');
    expect(fieldNames).toContain('participantCount');
    expect(fieldNames).toContain('selectedOptions');
  });
});

describe('reservationUpdateFields', () => {
  it('should be defined correctly', () => {
    expect(reservationUpdateFields.length).toBeGreaterThan(0);
    expect(reservationUpdateFields.length).toBe(16);
  });

  it('should contain participantCount field', () => {
    const field = reservationUpdateFields.find((f) => f.name === 'participantCount');
    expect(field).toBeDefined();
    expect(field?.label).toBe('参加人数');
    expect(field?.type).toBe('number');
    expect(field?.placeholder).toBe('1');
  });

  it('should contain name field', () => {
    const field = reservationUpdateFields.find((f) => f.name === 'name');
    expect(field).toBeDefined();
    expect(field?.label).toBe('名前');
    expect(field?.type).toBe('text');
    expect(field?.placeholder).toBe('名前を入力');
  });

  it('should contain email field', () => {
    const field = reservationUpdateFields.find((f) => f.name === 'email');
    expect(field).toBeDefined();
    expect(field?.label).toBe('メールアドレス');
    expect(field?.type).toBe('text');
    expect(field?.placeholder).toBe('メールアドレスを入力');
  });

  it('should contain phone field', () => {
    const field = reservationUpdateFields.find((f) => f.name === 'phone');
    expect(field).toBeDefined();
    expect(field?.label).toBe('電話番号');
    expect(field?.type).toBe('text');
    expect(field?.placeholder).toBe('電話番号を入力');
  });

  it('should contain notes field', () => {
    const field = reservationUpdateFields.find((f) => f.name === 'notes');
    expect(field).toBeDefined();
    expect(field?.label).toBe('備考');
    expect(field?.type).toBe('textarea');
    expect(field?.placeholder).toBe('備考を入力');
  });

  it('should contain isOptIn field', () => {
    const field = reservationUpdateFields.find((f) => f.name === 'isOptIn');
    expect(field).toBeDefined();
    expect(field?.label).toBe('マーケティング同意');
    expect(field?.type).toBe('boolean');
  });

  it('should contain status field', () => {
    const field = reservationUpdateFields.find((f) => f.name === 'status');
    expect(field).toBeDefined();
    expect(field?.label).toBe('ステータス');
    expect(field?.type).toBe('select');
    expect(field?.options).toEqual([
      { value: 'NEW', label: '新規' },
      { value: 'COMPLETED', label: '完了' },
      { value: 'CANCELLED', label: 'キャンセル（お客様都合）' },
      { value: 'NO_SHOW', label: 'キャンセル（無断）' },
    ]);
  });

  it('should contain selectedOptions field', () => {
    const field = reservationUpdateFields.find((f) => f.name === 'selectedOptions');
    expect(field).toBeDefined();
    expect(field?.label).toBe('選択オプション（JSON形式）');
    expect(field?.type).toBe('textarea');
    expect(field?.placeholder).toBe('{"key": "value"}');
  });

  it('should contain new form fields', () => {
    const fieldNames = reservationUpdateFields.map((f) => f.name);
    expect(fieldNames).toContain('nameKana');
    expect(fieldNames).toContain('gender');
    expect(fieldNames).toContain('birthDate');
    expect(fieldNames).toContain('referralSource');
    expect(fieldNames).toContain('referralSourceOther');
    expect(fieldNames).toContain('purpose');
    expect(fieldNames).toContain('purposeOther');
  });

  it('should contain all required fields', () => {
    const fieldNames = reservationUpdateFields.map((f) => f.name);
    expect(fieldNames).toContain('name');
    expect(fieldNames).toContain('email');
    expect(fieldNames).toContain('phone');
    expect(fieldNames).toContain('notes');
    expect(fieldNames).toContain('isOptIn');
    expect(fieldNames).toContain('participantCount');
    expect(fieldNames).toContain('status');
    expect(fieldNames).toContain('selectedOptions');
  });
});

describe('Type exports', () => {
  it('should export ReservationCreateFormData type', () => {
    const testData: ReservationCreateFormData = {
      sessionId: 'session-1',
      name: 'Test User',
      email: 'test@example.com',
      courseId: 'course-1',
      participantCount: 2,
      selectedOptions: '{"key": "value"}',
    };
    expect(testData).toBeDefined();
  });

  it('should export ReservationUpdateFormData type', () => {
    const testData: ReservationUpdateFormData = {
      participantCount: 3,
      status: 'COMPLETED',
      selectedOptions: '{"key": "value"}',
    };
    expect(testData).toBeDefined();
  });

  it('should allow partial ReservationUpdateFormData', () => {
    const testData: ReservationUpdateFormData = {
      participantCount: 3,
    };
    expect(testData).toBeDefined();
  });

  it('should allow empty ReservationUpdateFormData', () => {
    const testData: ReservationUpdateFormData = {};
    expect(testData).toBeDefined();
  });
});
