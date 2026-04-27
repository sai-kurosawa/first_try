import { ReservationMemo } from './reservation-memo.entity';

describe('ReservationMemo Entity', () => {
  const mockReservationId = 'reservation-123';
  const mockCreatedBy = 'employee-123';
  const mockStoreId = 'store-123';
  const mockOrganizationId = 'org-123';
  const mockContent = 'テストメモ内容';

  describe('create', () => {
    it('should create a new reservation memo', () => {
      const memo = ReservationMemo.create({
        reservationId: mockReservationId,
        createdBy: mockCreatedBy,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        content: mockContent,
      });

      expect(memo.id).toBeDefined();
      expect(memo.reservationId).toBe(mockReservationId);
      expect(memo.createdBy).toBe(mockCreatedBy);
      expect(memo.content).toBe(mockContent);
      expect(memo.createdAt).toBeInstanceOf(Date);
      expect(memo.updatedAt).toBeInstanceOf(Date);
    });

    it('should generate unique IDs for different memos', () => {
      const memo1 = ReservationMemo.create({
        reservationId: mockReservationId,
        createdBy: mockCreatedBy,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        content: 'Content 1',
      });
      const memo2 = ReservationMemo.create({
        reservationId: mockReservationId,
        createdBy: mockCreatedBy,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        content: 'Content 2',
      });

      expect(memo1.id).not.toBe(memo2.id);
    });

    it('should set createdAt and updatedAt to same value initially', () => {
      const memo = ReservationMemo.create({
        reservationId: mockReservationId,
        createdBy: mockCreatedBy,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        content: mockContent,
      });

      expect(memo.createdAt.getTime()).toBe(memo.updatedAt.getTime());
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a reservation memo from props', () => {
      const props = {
        id: 'memo-123',
        reservationId: mockReservationId,
        createdBy: mockCreatedBy,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        content: mockContent,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };

      const memo = ReservationMemo.reconstitute(props);

      expect(memo.id).toBe(props.id);
      expect(memo.reservationId).toBe(props.reservationId);
      expect(memo.createdBy).toBe(props.createdBy);
      expect(memo.content).toBe(props.content);
      expect(memo.createdAt).toEqual(props.createdAt);
      expect(memo.updatedAt).toEqual(props.updatedAt);
    });
  });

  describe('updateContent', () => {
    it('should update content and updatedAt', () => {
      const memo = ReservationMemo.create({
        reservationId: mockReservationId,
        createdBy: mockCreatedBy,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        content: 'Original content',
      });

      const originalUpdatedAt = new Date(memo.updatedAt);
      const newContent = 'Updated content';

      // Wait a bit to ensure updatedAt changes
      const waitTime = 10;
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          memo.updateContent(newContent);

          expect(memo.content).toBe(newContent);
          expect(memo.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
          resolve();
        }, waitTime);
      });
    });
  });

  describe('getters', () => {
    it('should return correct values for all getters', () => {
      const props = {
        id: 'memo-123',
        reservationId: mockReservationId,
        createdBy: mockCreatedBy,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        content: mockContent,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };

      const memo = ReservationMemo.reconstitute(props);

      expect(memo.id).toBe(props.id);
      expect(memo.reservationId).toBe(props.reservationId);
      expect(memo.createdBy).toBe(props.createdBy);
      expect(memo.content).toBe(props.content);
      expect(memo.createdAt).toEqual(props.createdAt);
      expect(memo.updatedAt).toEqual(props.updatedAt);
    });
  });
});
