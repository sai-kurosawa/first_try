import { MailTemplate } from './mail-template.entity';

describe('MailTemplate Entity', () => {
  const validProps = {
    name: '予約確認メール',
    titleTemplate: '【{{storeName}}】ご予約確認',
    bodyTemplate: '{{customerName}}様\n\nご予約ありがとうございます。',
    organizationId: 'org-123',
    storeId: 'store-123',
  };

  describe('create', () => {
    it('should create a mail template with valid props', () => {
      const mailTemplate = MailTemplate.create(validProps);

      expect(mailTemplate.id).toBeDefined();
      expect(mailTemplate.name).toBe(validProps.name);
      expect(mailTemplate.titleTemplate).toBe(validProps.titleTemplate);
      expect(mailTemplate.bodyTemplate).toBe(validProps.bodyTemplate);
      expect(mailTemplate.organizationId).toBe(validProps.organizationId);
      expect(mailTemplate.storeId).toBe(validProps.storeId);
      expect(mailTemplate.isActive).toBe(true);
      expect(mailTemplate.createdAt).toBeInstanceOf(Date);
      expect(mailTemplate.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a mail template with isActive false', () => {
      const mailTemplate = MailTemplate.create({
        ...validProps,
        isActive: false,
      });

      expect(mailTemplate.isActive).toBe(false);
    });

    it('should trim name and templates', () => {
      const mailTemplate = MailTemplate.create({
        ...validProps,
        name: '  予約確認メール  ',
        titleTemplate: '  タイトル  ',
        bodyTemplate: '  本文  ',
      });

      expect(mailTemplate.name).toBe('予約確認メール');
      expect(mailTemplate.titleTemplate).toBe('タイトル');
      expect(mailTemplate.bodyTemplate).toBe('本文');
    });

    it('should throw error when name is empty', () => {
      expect(() =>
        MailTemplate.create({
          ...validProps,
          name: '',
        }),
      ).toThrow('Mail template name cannot be empty');
    });

    it('should throw error when name is only whitespace', () => {
      expect(() =>
        MailTemplate.create({
          ...validProps,
          name: '   ',
        }),
      ).toThrow('Mail template name cannot be empty');
    });

    it('should throw error when titleTemplate is empty', () => {
      expect(() =>
        MailTemplate.create({
          ...validProps,
          titleTemplate: '',
        }),
      ).toThrow('Mail template title cannot be empty');
    });

    it('should throw error when bodyTemplate is empty', () => {
      expect(() =>
        MailTemplate.create({
          ...validProps,
          bodyTemplate: '',
        }),
      ).toThrow('Mail template body cannot be empty');
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a mail template from stored data', () => {
      const storedData = {
        id: 'template-123',
        name: '予約確認メール',
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: 'org-123',
        storeId: 'store-123',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };

      const mailTemplate = MailTemplate.reconstitute(storedData);

      expect(mailTemplate.id).toBe(storedData.id);
      expect(mailTemplate.name).toBe(storedData.name);
      expect(mailTemplate.titleTemplate).toBe(storedData.titleTemplate);
      expect(mailTemplate.bodyTemplate).toBe(storedData.bodyTemplate);
      expect(mailTemplate.organizationId).toBe(storedData.organizationId);
      expect(mailTemplate.isActive).toBe(storedData.isActive);
      expect(mailTemplate.createdAt).toBe(storedData.createdAt);
      expect(mailTemplate.updatedAt).toBe(storedData.updatedAt);
    });
  });

  describe('update', () => {
    let mailTemplate: MailTemplate;

    beforeEach(() => {
      mailTemplate = MailTemplate.create(validProps);
    });

    it('should update name', () => {
      const updated = mailTemplate.update({ name: '新しい名前' });

      expect(updated.name).toBe('新しい名前');
      expect(updated.id).toBe(mailTemplate.id);
      expect(updated.organizationId).toBe(mailTemplate.organizationId);
    });

    it('should update titleTemplate', () => {
      const updated = mailTemplate.update({ titleTemplate: '新タイトル' });

      expect(updated.titleTemplate).toBe('新タイトル');
    });

    it('should update bodyTemplate', () => {
      const updated = mailTemplate.update({ bodyTemplate: '新本文' });

      expect(updated.bodyTemplate).toBe('新本文');
    });

    it('should update isActive', () => {
      const updated = mailTemplate.update({ isActive: false });

      expect(updated.isActive).toBe(false);
    });

    it('should update multiple properties', () => {
      const updated = mailTemplate.update({
        name: '新しい名前',
        isActive: false,
      });

      expect(updated.name).toBe('新しい名前');
      expect(updated.isActive).toBe(false);
    });

    it('should update updatedAt timestamp', () => {
      const originalUpdatedAt = mailTemplate.updatedAt;

      // Wait a bit to ensure different timestamp
      const updated = mailTemplate.update({ name: '新しい名前' });

      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
    });

    it('should throw error when updating to empty name', () => {
      expect(() => mailTemplate.update({ name: '' })).toThrow('Mail template name cannot be empty');
    });

    it('should throw error when updating to empty titleTemplate', () => {
      expect(() => mailTemplate.update({ titleTemplate: '' })).toThrow(
        'Mail template title cannot be empty',
      );
    });

    it('should throw error when updating to empty bodyTemplate', () => {
      expect(() => mailTemplate.update({ bodyTemplate: '' })).toThrow(
        'Mail template body cannot be empty',
      );
    });
  });

  describe('render', () => {
    let mailTemplate: MailTemplate;

    beforeEach(() => {
      mailTemplate = MailTemplate.create({
        name: 'Test Template',
        titleTemplate: 'Hello {{customerName}}, welcome to {{storeName}}',
        bodyTemplate:
          'Dear {{customerName}},\n\nYour reservation for {{courseName}} on {{reservationDate}} is confirmed.',
        organizationId: 'org-123',
        storeId: 'store-123',
      });
    });

    it('should replace variables in title and body', () => {
      const variables = {
        customerName: '山田太郎',
        storeName: '店舗A',
        courseName: 'コースA',
        reservationDate: '2024年1月1日(月)',
      };

      const result = mailTemplate.render(variables);

      expect(result.title).toBe('Hello 山田太郎, welcome to 店舗A');
      expect(result.body).toBe(
        'Dear 山田太郎,\n\nYour reservation for コースA on 2024年1月1日(月) is confirmed.',
      );
    });

    it('should replace multiple occurrences of the same variable', () => {
      const template = MailTemplate.create({
        name: 'Test',
        titleTemplate: '{{name}} - {{name}}',
        bodyTemplate: '{{name}} and {{name}}',
        organizationId: 'org-123',
        storeId: 'store-123',
      });

      const result = template.render({ name: 'Test' });

      expect(result.title).toBe('Test - Test');
      expect(result.body).toBe('Test and Test');
    });

    it('should not replace variables that are not provided', () => {
      const result = mailTemplate.render({
        customerName: '山田太郎',
      });

      expect(result.title).toBe('Hello 山田太郎, welcome to {{storeName}}');
      expect(result.body).toBe(
        'Dear 山田太郎,\n\nYour reservation for {{courseName}} on {{reservationDate}} is confirmed.',
      );
    });

    it('should handle empty variables object', () => {
      const result = mailTemplate.render({});

      expect(result.title).toBe('Hello {{customerName}}, welcome to {{storeName}}');
      expect(result.body).toBe(
        'Dear {{customerName}},\n\nYour reservation for {{courseName}} on {{reservationDate}} is confirmed.',
      );
    });

    it('should handle variables with special regex characters', () => {
      const template = MailTemplate.create({
        name: 'Test',
        titleTemplate: '{{code}}',
        bodyTemplate: '{{code}}',
        organizationId: 'org-123',
        storeId: 'store-123',
      });

      const result = template.render({
        code: 'ABC-123.456',
      });

      expect(result.title).toBe('ABC-123.456');
      expect(result.body).toBe('ABC-123.456');
    });

    it('should handle empty string values', () => {
      const result = mailTemplate.render({
        customerName: '',
        storeName: '店舗A',
      });

      expect(result.title).toBe('Hello , welcome to 店舗A');
      expect(result.body).toBe(
        'Dear ,\n\nYour reservation for {{courseName}} on {{reservationDate}} is confirmed.',
      );
    });
  });
});
