import { Store } from './store.entity';

describe('Store Entity', () => {
  const mockOrganizationId = 'org-123';

  describe('email (multiple emails support)', () => {
    describe('create with email array', () => {
      it('should create store with multiple emails', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: ['test1@example.com', 'test2@example.com'],
        });

        expect(store.emails).toEqual(['test1@example.com', 'test2@example.com']);
        expect(store.email).toBe('test1@example.com,test2@example.com');
      });

      it('should create store with single email in array', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: ['test@example.com'],
        });

        expect(store.emails).toEqual(['test@example.com']);
        expect(store.email).toBe('test@example.com');
      });

      it('should create store with empty email array', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: [],
        });

        expect(store.emails).toEqual([]);
        expect(store.email).toBeNull();
      });

      it('should normalize and deduplicate emails', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: ['Test@Example.COM', 'test@example.com', '  test2@example.com  '],
        });

        expect(store.emails).toEqual(['test@example.com', 'test2@example.com']);
      });
    });

    describe('create with email string (backward compatibility)', () => {
      it('should create store with single email string', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: 'test@example.com',
        });

        expect(store.emails).toEqual(['test@example.com']);
        expect(store.email).toBe('test@example.com');
      });

      it('should handle comma-separated email string', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: 'test1@example.com,test2@example.com',
        });

        expect(store.emails).toEqual(['test1@example.com', 'test2@example.com']);
        expect(store.email).toBe('test1@example.com,test2@example.com');
      });
    });

    describe('update with email array', () => {
      it('should update store with multiple emails', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: 'old@example.com',
        });

        const updatedStore = store.update({
          email: ['new1@example.com', 'new2@example.com'],
        });

        expect(updatedStore.emails).toEqual(['new1@example.com', 'new2@example.com']);
        expect(updatedStore.email).toBe('new1@example.com,new2@example.com');
      });

      it('should clear emails when updating with empty array', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: ['test@example.com'],
        });

        const updatedStore = store.update({
          email: [],
        });

        expect(updatedStore.emails).toEqual([]);
        expect(updatedStore.email).toBeNull();
      });

      it('should preserve emails when not updating', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: ['test1@example.com', 'test2@example.com'],
        });

        const updatedStore = store.update({
          name: '新本店',
        });

        expect(updatedStore.emails).toEqual(['test1@example.com', 'test2@example.com']);
        expect(updatedStore.email).toBe('test1@example.com,test2@example.com');
      });
    });

    describe('reconstitute from comma-separated string', () => {
      it('should reconstitute with multiple emails', () => {
        const now = new Date();
        const store = Store.reconstitute({
          id: 'test-id',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: 'test1@example.com,test2@example.com,test3@example.com',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });

        expect(store.emails).toEqual([
          'test1@example.com',
          'test2@example.com',
          'test3@example.com',
        ]);
        expect(store.email).toBe('test1@example.com,test2@example.com,test3@example.com');
      });

      it('should reconstitute with single email', () => {
        const now = new Date();
        const store = Store.reconstitute({
          id: 'test-id',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: 'test@example.com',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });

        expect(store.emails).toEqual(['test@example.com']);
        expect(store.email).toBe('test@example.com');
      });

      it('should reconstitute with null email', () => {
        const now = new Date();
        const store = Store.reconstitute({
          id: 'test-id',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: null,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });

        expect(store.emails).toEqual([]);
        expect(store.email).toBeNull();
      });

      it('should reconstitute with empty string email', () => {
        const now = new Date();
        const store = Store.reconstitute({
          id: 'test-id',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          email: '',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });

        expect(store.emails).toEqual([]);
        expect(store.email).toBeNull();
      });
    });
  });

  describe('create', () => {
    it('should create a new store with required fields', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });

      expect(store.id).toBeDefined();
      expect(store.code).toBe('ST001');
      expect(store.name).toBe('本店');
      expect(store.organizationId).toBe(mockOrganizationId);
      expect(store.isActive).toBe(true);
      expect(store.createdAt).toBeInstanceOf(Date);
      expect(store.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a store with all fields', () => {
      const hours = {
        monday: '10:00-20:00',
        tuesday: '10:00-20:00',
      };
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        postalCode: '100-0001',
        prefecture: '東京都',
        address: '千代田区千代田1-1',
        phone: '03-1234-5678',
        logo: 'https://example.com/logo.png',
        siteName: '本店サイト',
        description: '本店の説明',
        imageUrl: 'https://example.com/image.jpg',
        mainColor: '#FF5733',
        returnUrl: 'https://example.com/lp',
        contactUrl: 'https://example.com/contact',
        ga4MeasurementId: 'G-XXXXXXXXXX',
        gtmContainerId: 'GTM-XXXXXXX',
        metaPixelId: '1234567890',
        customScript: '<script>console.log("custom")</script>',
        conversionScript: '<script>console.log("conversion")</script>',
        isActive: false,
        hours,
        startTime: '09:00',
        endTime: '18:00',
      });

      expect(store.postalCode).toBe('100-0001');
      expect(store.prefecture).toBe('東京都');
      expect(store.address).toBe('千代田区千代田1-1');
      expect(store.phone).toBe('03-1234-5678');
      expect(store.logo).toBe('https://example.com/logo.png');
      expect(store.siteName).toBe('本店サイト');
      expect(store.description).toBe('本店の説明');
      expect(store.imageUrl).toBe('https://example.com/image.jpg');
      expect(store.mainColor).toBe('#FF5733');
      expect(store.returnUrl).toBe('https://example.com/lp');
      expect(store.contactUrl).toBe('https://example.com/contact');
      expect(store.ga4MeasurementId).toBe('G-XXXXXXXXXX');
      expect(store.gtmContainerId).toBe('GTM-XXXXXXX');
      expect(store.metaPixelId).toBe('1234567890');
      expect(store.customScript).toBe('<script>console.log("custom")</script>');
      expect(store.conversionScript).toBe('<script>console.log("conversion")</script>');
      expect(store.isActive).toBe(false);
      expect(store.hours).toEqual(hours);
      expect(store.startTime).toBe('09:00');
      expect(store.endTime).toBe('18:00');
    });

    it('should throw error when startTime is after endTime', () => {
      expect(() => {
        Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          startTime: '18:00',
          endTime: '09:00',
        });
      }).toThrow('Start time must be before end time');
    });

    it('should throw error when startTime equals endTime', () => {
      expect(() => {
        Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          startTime: '09:00',
          endTime: '09:00',
        });
      }).toThrow('Start time must be before end time');
    });

    it('should allow startTime without endTime', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
      });

      expect(store.startTime).toBe('09:00');
      expect(store.endTime).toBeNull();
    });

    it('should allow endTime without startTime', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        endTime: '18:00',
      });

      expect(store.startTime).toBeNull();
      expect(store.endTime).toBe('18:00');
    });

    it('should handle empty string startTime and endTime in create', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '',
        endTime: '',
      });

      expect(store.startTime).toBeNull();
      expect(store.endTime).toBeNull();
    });

    it('should handle empty string startTime with valid endTime in create', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '',
        endTime: '18:00',
      });

      expect(store.startTime).toBeNull();
      expect(store.endTime).toBe('18:00');
    });

    it('should handle falsy startTime and endTime values that pass the if condition', () => {
      // This test is to cover the timeStringToMinutes null check
      // When both startTime and endTime are truthy strings, but one might be empty after processing
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '18:00',
      });

      // Update with empty strings to trigger the null check path in timeStringToMinutes
      // However, empty strings are falsy, so they won't pass the if condition
      // The null check in timeStringToMinutes is defensive programming
      const updatedStore = store.update({
        startTime: '',
        endTime: '',
      });

      expect(updatedStore.startTime).toBeNull();
      expect(updatedStore.endTime).toBeNull();
    });

    it('should handle valid startTime with empty string endTime in create', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '',
      });

      expect(store.startTime).toBe('09:00');
      expect(store.endTime).toBeNull();
    });

    it('should throw error when code is empty', () => {
      expect(() => {
        Store.create({
          code: '',
          name: '本店',
          organizationId: mockOrganizationId,
        });
      }).toThrow('Store code cannot be empty');
    });

    it('should throw error when code is whitespace only', () => {
      expect(() => {
        Store.create({
          code: '   ',
          name: '本店',
          organizationId: mockOrganizationId,
        });
      }).toThrow('Store code cannot be empty');
    });

    it('should throw error when name is empty', () => {
      expect(() => {
        Store.create({
          code: 'ST001',
          name: '',
          organizationId: mockOrganizationId,
        });
      }).toThrow('Store name cannot be empty');
    });

    it('should throw error when name is whitespace only', () => {
      expect(() => {
        Store.create({
          code: 'ST001',
          name: '   ',
          organizationId: mockOrganizationId,
        });
      }).toThrow('Store name cannot be empty');
    });

    it('should default isActive to true when not provided', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });

      expect(store.isActive).toBe(true);
    });

    it('should trim code and name', () => {
      const store = Store.create({
        code: '  ST001  ',
        name: '  本店  ',
        organizationId: mockOrganizationId,
      });

      expect(store.code).toBe('ST001');
      expect(store.name).toBe('本店');
    });

    it('should handle null optional fields', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        postalCode: undefined,
        prefecture: undefined,
        address: undefined,
        phone: undefined,
        logo: undefined,
        siteName: undefined,
        description: undefined,
        imageUrl: undefined,
        hours: undefined,
        startTime: undefined,
        endTime: undefined,
      });

      expect(store.postalCode).toBeNull();
      expect(store.prefecture).toBeNull();
      expect(store.address).toBeNull();
      expect(store.phone).toBeNull();
      expect(store.logo).toBeNull();
      expect(store.siteName).toBeNull();
      expect(store.description).toBeNull();
      expect(store.imageUrl).toBeNull();
      expect(store.hours).toBeNull();
      expect(store.startTime).toBeNull();
      expect(store.endTime).toBeNull();
    });

    it('should handle whitespace-only startTime and endTime in create', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '   ',
        endTime: '   ',
      });

      expect(store.startTime).toBeNull();
      expect(store.endTime).toBeNull();
    });
  });

  describe('update', () => {
    it('should update store code and name', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        code: 'ST002',
        name: '新本店',
      });

      expect(updatedStore.code).toBe('ST002');
      expect(updatedStore.name).toBe('新本店');
      expect(updatedStore.organizationId).toBe(mockOrganizationId);
      expect(updatedStore.updatedAt.getTime()).toBeGreaterThanOrEqual(store.updatedAt.getTime());
    });

    it('should update optional fields', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const hours = { monday: '10:00-20:00' };
      const updatedStore = store.update({
        postalCode: '100-0001',
        prefecture: '東京都',
        address: '千代田区千代田1-1',
        phone: '03-1234-5678',
        logo: 'https://example.com/logo.png',
        siteName: '本店サイト',
        description: '本店の説明',
        imageUrl: 'https://example.com/image.jpg',
        isActive: false,
        hours,
      });

      expect(updatedStore.postalCode).toBe('100-0001');
      expect(updatedStore.prefecture).toBe('東京都');
      expect(updatedStore.address).toBe('千代田区千代田1-1');
      expect(updatedStore.phone).toBe('03-1234-5678');
      expect(updatedStore.logo).toBe('https://example.com/logo.png');
      expect(updatedStore.siteName).toBe('本店サイト');
      expect(updatedStore.description).toBe('本店の説明');
      expect(updatedStore.imageUrl).toBe('https://example.com/image.jpg');
      expect(updatedStore.isActive).toBe(false);
      expect(updatedStore.hours).toEqual(hours);
    });

    it('should throw error when updating with empty code', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      expect(() => {
        store.update({ code: '' });
      }).toThrow('Store code cannot be empty');
    });

    it('should throw error when updating with empty name', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      expect(() => {
        store.update({ name: '' });
      }).toThrow('Store name cannot be empty');
    });

    it('should preserve existing values when updating only some fields', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        postalCode: '100-0001',
        prefecture: '東京都',
        logo: 'https://example.com/logo.png',
        siteName: '本店サイト',
        description: '本店の説明',
        imageUrl: 'https://example.com/image.jpg',
      });
      const updatedStore = store.update({
        name: '新本店',
      });

      expect(updatedStore.code).toBe('ST001');
      expect(updatedStore.name).toBe('新本店');
      expect(updatedStore.postalCode).toBe('100-0001');
      expect(updatedStore.prefecture).toBe('東京都');
      expect(updatedStore.logo).toBe('https://example.com/logo.png');
      expect(updatedStore.siteName).toBe('本店サイト');
      expect(updatedStore.description).toBe('本店の説明');
      expect(updatedStore.imageUrl).toBe('https://example.com/image.jpg');
    });

    it('should update single optional field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        postalCode: '100-0001',
      });

      expect(updatedStore.postalCode).toBe('100-0001');
      expect(updatedStore.prefecture).toBeNull();
      expect(updatedStore.address).toBeNull();
      expect(updatedStore.phone).toBeNull();
    });

    it('should update logo field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        logo: 'https://example.com/new-logo.png',
      });

      expect(updatedStore.logo).toBe('https://example.com/new-logo.png');
    });

    it('should update siteName field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        siteName: '新サイト名',
      });

      expect(updatedStore.siteName).toBe('新サイト名');
    });

    it('should update description field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        description: '新しい説明',
      });

      expect(updatedStore.description).toBe('新しい説明');
    });

    it('should update imageUrl field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        imageUrl: 'https://example.com/new-image.jpg',
      });

      expect(updatedStore.imageUrl).toBe('https://example.com/new-image.jpg');
    });

    it('should update email field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        email: 'store@example.com',
      });

      expect(updatedStore.email).toBe('store@example.com');
    });

    it('should update mainColor field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        mainColor: '#FF5733',
      });

      expect(updatedStore.mainColor).toBe('#FF5733');
    });

    it('should update returnUrl field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        returnUrl: 'https://example.com/lp',
      });

      expect(updatedStore.returnUrl).toBe('https://example.com/lp');
    });

    it('should preserve existing returnUrl when not updated', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        returnUrl: 'https://example.com/original',
      });
      const updatedStore = store.update({
        name: '新本店',
      });

      expect(updatedStore.returnUrl).toBe('https://example.com/original');
    });

    it('should update contactUrl field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        contactUrl: 'https://example.com/contact',
      });

      expect(updatedStore.contactUrl).toBe('https://example.com/contact');
    });

    it('should preserve existing contactUrl when not updated', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        contactUrl: 'https://example.com/original-contact',
      });
      const updatedStore = store.update({
        name: '新本店',
      });

      expect(updatedStore.contactUrl).toBe('https://example.com/original-contact');
    });

    it('should update ga4MeasurementId field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        ga4MeasurementId: 'G-XXXXXXXXXX',
      });

      expect(updatedStore.ga4MeasurementId).toBe('G-XXXXXXXXXX');
    });

    it('should update gtmContainerId field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        gtmContainerId: 'GTM-XXXXXXX',
      });

      expect(updatedStore.gtmContainerId).toBe('GTM-XXXXXXX');
    });

    it('should update metaPixelId field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        metaPixelId: '1234567890',
      });

      expect(updatedStore.metaPixelId).toBe('1234567890');
    });

    it('should update courseListImageUrl field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        courseListImageUrl: 'https://example.com/course-list.png',
      });

      expect(updatedStore.courseListImageUrl).toBe('https://example.com/course-list.png');
    });

    it('should update courseListDescription field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        courseListDescription: 'コース一覧の説明文',
      });

      expect(updatedStore.courseListDescription).toBe('コース一覧の説明文');
    });

    it('should update isActive field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        isActive: true,
      });
      const updatedStore = store.update({
        isActive: false,
      });

      expect(updatedStore.isActive).toBe(false);
    });

    it('should update hours field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const newHours = { monday: '09:00-21:00', tuesday: '09:00-21:00' };
      const updatedStore = store.update({
        hours: newHours,
      });

      expect(updatedStore.hours).toEqual(newHours);
    });

    it('should update startTime field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        startTime: '09:00',
      });

      expect(updatedStore.startTime).toBe('09:00');
    });

    it('should update endTime field', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        endTime: '18:00',
      });

      expect(updatedStore.endTime).toBe('18:00');
    });

    it('should update both startTime and endTime fields', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        startTime: '09:00',
        endTime: '18:00',
      });

      expect(updatedStore.startTime).toBe('09:00');
      expect(updatedStore.endTime).toBe('18:00');
    });

    it('should preserve existing startTime and endTime when not updated', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '18:00',
      });
      const updatedStore = store.update({
        name: '新本店',
      });

      expect(updatedStore.name).toBe('新本店');
      expect(updatedStore.startTime).toBe('09:00');
      expect(updatedStore.endTime).toBe('18:00');
    });

    it('should throw error when updating with whitespace only code', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      expect(() => {
        store.update({ code: '   ' });
      }).toThrow('Store code cannot be empty');
    });

    it('should throw error when updating with whitespace only name', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      expect(() => {
        store.update({ name: '   ' });
      }).toThrow('Store name cannot be empty');
    });

    it('should throw error when startTime is after endTime', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });

      expect(() => {
        store.update({
          startTime: '18:00',
          endTime: '09:00',
        });
      }).toThrow('Start time must be before end time');
    });

    it('should throw error when startTime equals endTime', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });

      expect(() => {
        store.update({
          startTime: '09:00',
          endTime: '09:00',
        });
      }).toThrow('Start time must be before end time');
    });

    it('should allow updating startTime without endTime', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        endTime: '18:00',
      });

      const updatedStore = store.update({
        startTime: '09:00',
      });

      expect(updatedStore.startTime).toBe('09:00');
      expect(updatedStore.endTime).toBe('18:00');
    });

    it('should allow updating endTime without startTime', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
      });

      const updatedStore = store.update({
        endTime: '18:00',
      });

      expect(updatedStore.startTime).toBe('09:00');
      expect(updatedStore.endTime).toBe('18:00');
    });

    it('should handle null startTime and endTime in update', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '18:00',
      });

      const updatedStore = store.update({
        startTime: null as any,
        endTime: null as any,
      });

      expect(updatedStore.startTime).toBeNull();
      expect(updatedStore.endTime).toBeNull();
    });

    it('should handle undefined startTime and endTime in update', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '18:00',
      });

      const updatedStore = store.update({
        startTime: undefined,
        endTime: undefined,
      });

      expect(updatedStore.startTime).toBe('09:00');
      expect(updatedStore.endTime).toBe('18:00');
    });

    it('should handle empty string startTime and endTime in update', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '18:00',
      });

      const updatedStore = store.update({
        startTime: '',
        endTime: '',
      });

      expect(updatedStore.startTime).toBeNull();
      expect(updatedStore.endTime).toBeNull();
    });

    it('should handle whitespace-only startTime and endTime in update', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '18:00',
      });

      const updatedStore = store.update({
        startTime: '   ',
        endTime: '   ',
      });

      expect(updatedStore.startTime).toBeNull();
      expect(updatedStore.endTime).toBeNull();
    });

    it('should trim code and name when updating', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
      });
      const updatedStore = store.update({
        code: '  ST002  ',
        name: '  新本店  ',
      });

      expect(updatedStore.code).toBe('ST002');
      expect(updatedStore.name).toBe('新本店');
    });

    it('should preserve existing optional fields when updating code only', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        postalCode: '100-0001',
        prefecture: '東京都',
        address: '千代田区千代田1-1',
        phone: '03-1234-5678',
        logo: 'https://example.com/logo.png',
        siteName: '本店サイト',
        description: '本店の説明',
        imageUrl: 'https://example.com/image.jpg',
        isActive: true,
        hours: { monday: '10:00-20:00' },
      });
      const updatedStore = store.update({
        code: 'ST002',
      });

      expect(updatedStore.code).toBe('ST002');
      expect(updatedStore.name).toBe('本店');
      expect(updatedStore.postalCode).toBe('100-0001');
      expect(updatedStore.prefecture).toBe('東京都');
      expect(updatedStore.address).toBe('千代田区千代田1-1');
      expect(updatedStore.phone).toBe('03-1234-5678');
      expect(updatedStore.logo).toBe('https://example.com/logo.png');
      expect(updatedStore.siteName).toBe('本店サイト');
      expect(updatedStore.description).toBe('本店の説明');
      expect(updatedStore.imageUrl).toBe('https://example.com/image.jpg');
      expect(updatedStore.isActive).toBe(true);
      expect(updatedStore.hours).toEqual({ monday: '10:00-20:00' });
    });

    it('should preserve existing startTime and endTime when updating other fields', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '18:00',
      });
      const updatedStore = store.update({
        name: '新本店',
      });

      expect(updatedStore.name).toBe('新本店');
      expect(updatedStore.startTime).toBe('09:00');
      expect(updatedStore.endTime).toBe('18:00');
    });
  });

  describe('reconstitute', () => {
    it('should reconstruct a store from persistence', () => {
      const now = new Date();
      const store = Store.reconstitute({
        id: 'test-id',
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        postalCode: '100-0001',
        prefecture: '東京都',
        address: '千代田区千代田1-1',
        phone: '03-1234-5678',
        logo: 'https://example.com/logo.png',
        siteName: '本店サイト',
        description: '本店の説明',
        imageUrl: 'https://example.com/image.jpg',
        mainColor: '#FF5733',
        returnUrl: 'https://example.com/return',
        isActive: true,
        hours: { monday: '10:00-20:00' },
        startTime: '09:00',
        endTime: '18:00',
        createdAt: now,
        updatedAt: now,
      });

      expect(store.id).toBe('test-id');
      expect(store.code).toBe('ST001');
      expect(store.name).toBe('本店');
      expect(store.organizationId).toBe(mockOrganizationId);
      expect(store.logo).toBe('https://example.com/logo.png');
      expect(store.siteName).toBe('本店サイト');
      expect(store.description).toBe('本店の説明');
      expect(store.imageUrl).toBe('https://example.com/image.jpg');
      expect(store.mainColor).toBe('#FF5733');
      expect(store.returnUrl).toBe('https://example.com/return');
      expect(store.isActive).toBe(true);
      expect(store.hours).toEqual({ monday: '10:00-20:00' });
      expect(store.startTime).toBe('09:00');
      expect(store.endTime).toBe('18:00');
      expect(store.createdAt).toEqual(now);
      expect(store.updatedAt).toEqual(now);
    });

    it('should reconstruct a store with null optional fields', () => {
      const now = new Date();
      const store = Store.reconstitute({
        id: 'test-id',
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        postalCode: null,
        prefecture: null,
        address: null,
        phone: null,
        logo: null,
        siteName: null,
        description: null,
        imageUrl: null,
        isActive: true,
        hours: null,
        startTime: null,
        endTime: null,
        createdAt: now,
        updatedAt: now,
      });

      expect(store.postalCode).toBeNull();
      expect(store.prefecture).toBeNull();
      expect(store.address).toBeNull();
      expect(store.phone).toBeNull();
      expect(store.logo).toBeNull();
      expect(store.siteName).toBeNull();
      expect(store.description).toBeNull();
      expect(store.imageUrl).toBeNull();
      expect(store.hours).toBeNull();
      expect(store.startTime).toBeNull();
      expect(store.endTime).toBeNull();
    });
  });

  describe('calendarSlotMinutes', () => {
    describe('create', () => {
      it('should default calendarSlotMinutes to 15 when not provided', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
        });

        expect(store.calendarSlotMinutes).toBe(15);
      });

      it('should create store with calendarSlotMinutes set to 15', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          calendarSlotMinutes: 15,
        });

        expect(store.calendarSlotMinutes).toBe(15);
      });

      it('should create store with calendarSlotMinutes set to 30', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          calendarSlotMinutes: 30,
        });

        expect(store.calendarSlotMinutes).toBe(30);
      });

      it('should create store with calendarSlotMinutes set to 60', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          calendarSlotMinutes: 60,
        });

        expect(store.calendarSlotMinutes).toBe(60);
      });
    });

    describe('update', () => {
      it('should update calendarSlotMinutes from 15 to 30', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          calendarSlotMinutes: 15,
        });

        const updatedStore = store.update({
          calendarSlotMinutes: 30,
        });

        expect(updatedStore.calendarSlotMinutes).toBe(30);
      });

      it('should update calendarSlotMinutes from 30 to 60', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          calendarSlotMinutes: 30,
        });

        const updatedStore = store.update({
          calendarSlotMinutes: 60,
        });

        expect(updatedStore.calendarSlotMinutes).toBe(60);
      });

      it('should preserve calendarSlotMinutes when not updating', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          calendarSlotMinutes: 30,
        });

        const updatedStore = store.update({
          name: '新本店',
        });

        expect(updatedStore.calendarSlotMinutes).toBe(30);
      });
    });

    describe('reconstitute', () => {
      it('should reconstitute store with calendarSlotMinutes', () => {
        const now = new Date();
        const store = Store.reconstitute({
          id: 'test-id',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          isActive: true,
          calendarSlotMinutes: 60,
          createdAt: now,
          updatedAt: now,
        });

        expect(store.calendarSlotMinutes).toBe(60);
      });

      it('should reconstitute store with null calendarSlotMinutes', () => {
        const now = new Date();
        const store = Store.reconstitute({
          id: 'test-id',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          isActive: true,
          calendarSlotMinutes: null,
          createdAt: now,
          updatedAt: now,
        });

        expect(store.calendarSlotMinutes).toBeNull();
      });
    });
  });

  describe('customScript and conversionScript', () => {
    describe('create', () => {
      it('should create store with customScript and conversionScript', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          customScript: '<script>custom</script>',
          conversionScript: '<script>conversion</script>',
        });

        expect(store.customScript).toBe('<script>custom</script>');
        expect(store.conversionScript).toBe('<script>conversion</script>');
      });

      it('should default customScript and conversionScript to null when not provided', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
        });

        expect(store.customScript).toBeNull();
        expect(store.conversionScript).toBeNull();
      });
    });

    describe('update', () => {
      it('should update customScript', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
        });

        const updatedStore = store.update({
          customScript: '<script>new custom</script>',
        });

        expect(updatedStore.customScript).toBe('<script>new custom</script>');
      });

      it('should update conversionScript', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
        });

        const updatedStore = store.update({
          conversionScript: '<script>new conversion</script>',
        });

        expect(updatedStore.conversionScript).toBe('<script>new conversion</script>');
      });

      it('should preserve existing customScript and conversionScript when not updating', () => {
        const store = Store.create({
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          customScript: '<script>existing custom</script>',
          conversionScript: '<script>existing conversion</script>',
        });

        const updatedStore = store.update({
          name: '新本店',
        });

        expect(updatedStore.customScript).toBe('<script>existing custom</script>');
        expect(updatedStore.conversionScript).toBe('<script>existing conversion</script>');
      });
    });

    describe('reconstitute', () => {
      it('should reconstitute with customScript and conversionScript', () => {
        const now = new Date();
        const store = Store.reconstitute({
          id: 'test-id',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          customScript: '<script>custom</script>',
          conversionScript: '<script>conversion</script>',
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });

        expect(store.customScript).toBe('<script>custom</script>');
        expect(store.conversionScript).toBe('<script>conversion</script>');
      });

      it('should reconstitute with null customScript and conversionScript', () => {
        const now = new Date();
        const store = Store.reconstitute({
          id: 'test-id',
          code: 'ST001',
          name: '本店',
          organizationId: mockOrganizationId,
          customScript: null,
          conversionScript: null,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });

        expect(store.customScript).toBeNull();
        expect(store.conversionScript).toBeNull();
      });
    });
  });

  describe('timeStringToMinutes coverage', () => {
    it('should handle update with null startTime when existing endTime is set to cover timeStringToMinutes null check', () => {
      // Create store with both startTime and endTime
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '18:00',
      });

      // Update with null startTime - this should not call timeStringToMinutes with null
      // because the condition checks if both are truthy
      // But we need to test the case where timeStringToMinutes might receive null
      // This happens when update is called with null explicitly
      const updatedStore = store.update({
        startTime: null as any,
      });

      expect(updatedStore.startTime).toBeNull();
      expect(updatedStore.endTime).toBe('18:00');
    });

    it('should handle update with null endTime when existing startTime is set', () => {
      const store = Store.create({
        code: 'ST001',
        name: '本店',
        organizationId: mockOrganizationId,
        startTime: '09:00',
        endTime: '18:00',
      });

      const updatedStore = store.update({
        endTime: null as any,
      });

      expect(updatedStore.startTime).toBe('09:00');
      expect(updatedStore.endTime).toBeNull();
    });
  });
});
