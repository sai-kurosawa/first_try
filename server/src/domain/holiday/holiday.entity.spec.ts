import { Holiday } from './holiday.entity';

describe('Holiday Entity', () => {
  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-1';

  describe('create', () => {
    it('should create a new holiday with required fields', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      expect(holiday.id).toBeDefined();
      expect(holiday.name).toBe('元日');
      expect(holiday.date).toEqual(date);
      expect(holiday.organizationId).toBe(mockOrganizationId);
      expect(holiday.storeId).toBe(mockStoreId);
      expect(holiday.createdAt).toBeInstanceOf(Date);
      expect(holiday.updatedAt).toBeInstanceOf(Date);
    });

    it('should trim holiday name', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '  元日  ',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      expect(holiday.name).toBe('元日');
    });

    it('should throw error when name is empty', () => {
      const date = new Date('2024-01-01');
      expect(() => {
        Holiday.create({
          name: '',
          date,
          organizationId: mockOrganizationId,
          storeId: mockStoreId,
        });
      }).toThrow('Holiday name cannot be empty');
    });

    it('should throw error when name is only whitespace', () => {
      const date = new Date('2024-01-01');
      expect(() => {
        Holiday.create({
          name: '   ',
          date,
          organizationId: mockOrganizationId,
          storeId: mockStoreId,
        });
      }).toThrow('Holiday name cannot be empty');
    });

    it('should throw error when name is too long', () => {
      const date = new Date('2024-01-01');
      const longName = 'ア'.repeat(256);
      expect(() => {
        Holiday.create({
          name: longName,
          date,
          organizationId: mockOrganizationId,
          storeId: mockStoreId,
        });
      }).toThrow('Holiday name must be less than 255 characters');
    });

    it('should throw error when date is not provided', () => {
      expect(() => {
        Holiday.create({
          name: '元日',
          date: undefined as any,
          organizationId: mockOrganizationId,
          storeId: mockStoreId,
        });
      }).toThrow('Holiday date is required');
    });

    it('should accept any string for name', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日123',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      expect(holiday.name).toBe('元日123');
    });
  });

  describe('update', () => {
    it('should update holiday name', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const updatedHoliday = holiday.update({ name: '元旦' });

      expect(updatedHoliday.name).toBe('元旦');
      expect(updatedHoliday.date).toEqual(date);
      expect(updatedHoliday.organizationId).toBe(mockOrganizationId);
      expect(updatedHoliday.updatedAt.getTime()).toBeGreaterThanOrEqual(
        holiday.updatedAt.getTime(),
      );
    });

    it('should update holiday date', () => {
      const date = new Date('2024-01-01');
      const newDate = new Date('2024-12-31');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const updatedHoliday = holiday.update({ date: newDate });

      expect(updatedHoliday.date).toEqual(newDate);
      expect(updatedHoliday.name).toBe('元日');
    });

    it('should update both name and date', () => {
      const date = new Date('2024-01-01');
      const newDate = new Date('2024-12-31');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const updatedHoliday = holiday.update({ name: '大晦日', date: newDate });

      expect(updatedHoliday.name).toBe('大晦日');
      expect(updatedHoliday.date).toEqual(newDate);
    });

    it('should keep original values when not updating', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const updatedHoliday = holiday.update({});

      expect(updatedHoliday.name).toBe('元日');
      expect(updatedHoliday.date).toEqual(date);
    });

    it('should throw error when updating with empty name', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      expect(() => {
        holiday.update({ name: '' });
      }).toThrow('Holiday name cannot be empty');
    });

    it('should throw error when updating with name that is too long', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const longName = 'ア'.repeat(256);
      expect(() => {
        holiday.update({ name: longName });
      }).toThrow('Holiday name must be less than 255 characters');
    });

    it('should keep original date when date is not provided in update', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const updatedHoliday = holiday.update({ name: '元旦' });
      expect(updatedHoliday.date).toEqual(date);
    });

    it('should accept any string when updating name', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      const updated = holiday.update({ name: '元日123' });
      expect(updated.name).toBe('元日123');
    });

    it('should throw error when updating with null date', () => {
      const date = new Date('2024-01-01');
      const holiday = Holiday.create({
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });
      expect(() => {
        holiday.update({ date: null as any });
      }).toThrow('Holiday date is required');
    });
  });

  describe('reconstitute', () => {
    it('should reconstruct a holiday from persistence', () => {
      const now = new Date();
      const date = new Date('2024-01-01');
      const holiday = Holiday.reconstitute({
        id: 'test-id',
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        createdAt: now,
        updatedAt: now,
      });

      expect(holiday.id).toBe('test-id');
      expect(holiday.name).toBe('元日');
      expect(holiday.date).toEqual(date);
      expect(holiday.organizationId).toBe(mockOrganizationId);
      expect(holiday.storeId).toBe(mockStoreId);
      expect(holiday.createdAt).toEqual(now);
      expect(holiday.updatedAt).toEqual(now);
    });
  });

  describe('getters', () => {
    it('should return all getters', () => {
      const now = new Date();
      const date = new Date('2024-01-01');
      const holiday = Holiday.reconstitute({
        id: 'test-id',
        name: '元日',
        date,
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        createdAt: now,
        updatedAt: now,
      });

      expect(holiday.id).toBe('test-id');
      expect(holiday.name).toBe('元日');
      expect(holiday.date).toEqual(date);
      expect(holiday.organizationId).toBe(mockOrganizationId);
      expect(holiday.storeId).toBe(mockStoreId);
      expect(holiday.createdAt).toEqual(now);
      expect(holiday.updatedAt).toEqual(now);
    });
  });
});
