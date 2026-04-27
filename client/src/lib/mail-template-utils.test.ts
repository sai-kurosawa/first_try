import {
  mailTemplateCreateSchema,
  mailTemplateUpdateSchema,
  mailTemplateCreateFields,
  mailTemplateUpdateFields,
} from './mail-template-utils';

describe('mailTemplateCreateSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      name: 'メニュー前日リマインダー',
      titleTemplate: '【{{店舗名}}】明日のメニューのご案内',
      bodyTemplate: 'こんにちは、{{顧客名}}様',
      isActive: true,
    };
    const result = mailTemplateCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if name is empty', () => {
    const invalidData = {
      name: '',
      titleTemplate: '件名',
      bodyTemplate: '本文',
      hoursBefore: 1,
      isActive: true,
    };
    const result = mailTemplateCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('テンプレート名は必須です');
    }
  });

  it('should fail if titleTemplate is empty', () => {
    const invalidData = {
      name: 'テンプレート名',
      titleTemplate: '',
      bodyTemplate: '本文',
      hoursBefore: 1,
      isActive: true,
    };
    const result = mailTemplateCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('件名テンプレートは必須です');
    }
  });

  it('should fail if bodyTemplate is empty', () => {
    const invalidData = {
      name: 'テンプレート名',
      titleTemplate: '件名',
      bodyTemplate: '',
      hoursBefore: 1,
      isActive: true,
    };
    const result = mailTemplateCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('本文テンプレートは必須です');
    }
  });

  it('should default isActive to true', () => {
    const data = {
      name: 'テンプレート名',
      titleTemplate: '件名',
      bodyTemplate: '本文',
      hoursBefore: 1,
    };
    const result = mailTemplateCreateSchema.safeParse(data);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isActive).toBe(true);
    }
  });
});

describe('mailTemplateUpdateSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      name: 'メニュー前日リマインダー',
      titleTemplate: '【{{店舗名}}】明日のメニューのご案内',
      bodyTemplate: 'こんにちは、{{顧客名}}様',
      hoursBefore: 1,
      isActive: false,
    };
    const result = mailTemplateUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should allow isActive to be optional', () => {
    const validData = {
      name: 'テンプレート名',
      titleTemplate: '件名',
      bodyTemplate: '本文',
      hoursBefore: 1,
      // isActive is optional
    };
    const result = mailTemplateUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if name is empty', () => {
    const invalidData = {
      name: '',
      titleTemplate: '件名',
      bodyTemplate: '本文',
      hoursBefore: 1,
    };
    const result = mailTemplateUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

describe('mailTemplateCreateFields', () => {
  it('should be defined correctly', () => {
    expect(mailTemplateCreateFields.length).toBeGreaterThan(0);
    expect(mailTemplateCreateFields.find((f) => f.name === 'name')).toBeDefined();
    expect(mailTemplateCreateFields.find((f) => f.name === 'titleTemplate')).toBeDefined();
    expect(mailTemplateCreateFields.find((f) => f.name === 'bodyTemplate')).toBeDefined();
    expect(mailTemplateCreateFields.find((f) => f.name === 'isActive')).toBeDefined();
  });

  it('should have isActive field with boolean type', () => {
    const isActiveField = mailTemplateCreateFields.find((f) => f.name === 'isActive');
    expect(isActiveField).toBeDefined();
    expect(isActiveField?.type).toBe('boolean');
  });
});

describe('mailTemplateUpdateFields', () => {
  it('should be defined correctly', () => {
    expect(mailTemplateUpdateFields.length).toBeGreaterThan(0);
    expect(mailTemplateUpdateFields.find((f) => f.name === 'name')).toBeDefined();
    expect(mailTemplateUpdateFields.find((f) => f.name === 'isActive')).toBeDefined();
  });

  it('should have isActive field with boolean type', () => {
    const isActiveField = mailTemplateUpdateFields.find((f) => f.name === 'isActive');
    expect(isActiveField).toBeDefined();
    expect(isActiveField?.type).toBe('boolean');
  });
});
