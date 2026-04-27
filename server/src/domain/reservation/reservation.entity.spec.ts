import { Reservation, ReservationStatus } from './reservation.entity';

describe('Reservation Entity', () => {
  const mockProps = {
    sessionId: 'session-123',
    customerId: 'customer-123',
    name: 'Test Customer',
    email: 'test@example.com',
    phone: '090-1234-5678',
    notes: 'Test notes',
    isOptIn: true,
    scheduleId: 'schedule-123',
    courseId: 'course-123',
    organizationId: 'org-123',
    participantCount: 2,
    storeId: 'store-123',
    nameKana: 'テスト カスタマー',
    gender: '男性',
    birthDate: new Date('1990-01-15'),
    referralSource: 'Google検索',
    referralSourceOther: undefined,
    purpose: 'ダイエット・減量',
    purposeOther: undefined,
  };

  describe('create', () => {
    it('should create a new reservation with default status NEW', () => {
      const reservation = Reservation.create(mockProps);

      expect(reservation.id).toBeDefined();
      expect(reservation.sessionId).toBe(mockProps.sessionId);
      expect(reservation.customerId).toBe(mockProps.customerId);
      expect(reservation.name).toBe(mockProps.name);
      expect(reservation.email).toBe(mockProps.email);
      expect(reservation.phone).toBe(mockProps.phone);
      expect(reservation.notes).toBe(mockProps.notes);
      expect(reservation.isOptIn).toBe(mockProps.isOptIn);
      expect(reservation.scheduleId).toBe(mockProps.scheduleId);
      expect(reservation.courseId).toBe(mockProps.courseId);
      expect(reservation.organizationId).toBe(mockProps.organizationId);
      expect(reservation.participantCount).toBe(mockProps.participantCount);
      expect(reservation.status).toBe(ReservationStatus.NEW);
      expect(reservation.confirmationCode).toBeDefined();
      expect(reservation.storeId).toBe(mockProps.storeId);
      expect(reservation.nameKana).toBe(mockProps.nameKana);
      expect(reservation.gender).toBe(mockProps.gender);
      expect(reservation.birthDate).toEqual(mockProps.birthDate);
      expect(reservation.referralSource).toBe(mockProps.referralSource);
      expect(reservation.referralSourceOther).toBeUndefined();
      expect(reservation.purpose).toBe(mockProps.purpose);
      expect(reservation.purposeOther).toBeUndefined();
      expect(reservation.createdAt).toBeInstanceOf(Date);
      expect(reservation.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a reservation without new optional fields', () => {
      const minProps = {
        sessionId: 'session-123',
        customerId: 'customer-123',
        email: 'test@example.com',
        isOptIn: false,
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        organizationId: 'org-123',
        participantCount: 1,
        storeId: 'store-123',
      };
      const reservation = Reservation.create(minProps);

      expect(reservation.name).toBeUndefined();
      expect(reservation.phone).toBeUndefined();
      expect(reservation.nameKana).toBeUndefined();
      expect(reservation.gender).toBeUndefined();
      expect(reservation.birthDate).toBeUndefined();
      expect(reservation.referralSource).toBeUndefined();
      expect(reservation.purpose).toBeUndefined();
    });

    it('should create a reservation with selectedOptions', () => {
      const selectedOptions = { specialRequest: '車椅子での参加希望' };
      const reservation = Reservation.create({
        ...mockProps,
        selectedOptions,
      });

      expect(reservation.selectedOptions).toEqual(selectedOptions);
    });

    it('should generate unique confirmation codes', () => {
      const reservation1 = Reservation.create(mockProps);
      const reservation2 = Reservation.create(mockProps);

      expect(reservation1.confirmationCode).not.toBe(reservation2.confirmationCode);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a reservation from props', () => {
      const props = {
        id: 'reservation-123',
        sessionId: 'session-123',
        customerId: 'customer-123',
        name: 'Test Customer',
        email: 'test@example.com',
        phone: '090-1234-5678',
        notes: 'Test notes',
        isOptIn: true,
        scheduleId: 'schedule-123',
        courseId: 'course-123',
        organizationId: 'org-123',
        participantCount: 2,
        status: ReservationStatus.NEW,
        confirmationCode: 'ABC123',
        storeId: 'store-123',
        nameKana: 'テスト カスタマー',
        gender: '女性',
        birthDate: new Date('1985-06-20'),
        referralSource: 'その他',
        referralSourceOther: '友人の紹介',
        purpose: 'その他',
        purposeOther: 'リハビリ',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };

      const reservation = Reservation.reconstitute(props);

      expect(reservation.id).toBe(props.id);
      expect(reservation.name).toBe(props.name);
      expect(reservation.email).toBe(props.email);
      expect(reservation.status).toBe(props.status);
      expect(reservation.confirmationCode).toBe(props.confirmationCode);
      expect(reservation.nameKana).toBe(props.nameKana);
      expect(reservation.gender).toBe(props.gender);
      expect(reservation.birthDate).toEqual(props.birthDate);
      expect(reservation.referralSource).toBe(props.referralSource);
      expect(reservation.referralSourceOther).toBe(props.referralSourceOther);
      expect(reservation.purpose).toBe(props.purpose);
      expect(reservation.purposeOther).toBe(props.purposeOther);
      expect(reservation.createdAt).toEqual(props.createdAt);
      expect(reservation.updatedAt).toEqual(props.updatedAt);
    });
  });

  describe('update', () => {
    it('should update participantCount', () => {
      const reservation = Reservation.create(mockProps);
      const updated = reservation.update({ participantCount: 5 });

      expect(updated.participantCount).toBe(5);
      expect(updated.id).toBe(reservation.id);
      expect(updated.status).toBe(reservation.status);
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(reservation.updatedAt.getTime());
    });

    it('should update status', () => {
      const reservation = Reservation.create(mockProps);
      const updated = reservation.update({ status: ReservationStatus.CANCELLED });

      expect(updated.status).toBe(ReservationStatus.CANCELLED);
      expect(updated.id).toBe(reservation.id);
    });

    it('should update selectedOptions', () => {
      const reservation = Reservation.create(mockProps);
      const newOptions = { note: 'Test note' };
      const updated = reservation.update({ selectedOptions: newOptions });

      expect(updated.selectedOptions).toEqual(newOptions);
    });

    it('should update name, email, phone, notes, isOptIn', () => {
      const reservation = Reservation.create(mockProps);
      const updated = reservation.update({
        name: 'New Name',
        email: 'new@example.com',
        phone: '000-0000-0000',
        notes: 'New notes',
        isOptIn: false,
      });

      expect(updated.name).toBe('New Name');
      expect(updated.email).toBe('new@example.com');
      expect(updated.phone).toBe('000-0000-0000');
      expect(updated.notes).toBe('New notes');
      expect(updated.isOptIn).toBe(false);
    });

    it('should update new form fields', () => {
      const reservation = Reservation.create(mockProps);
      const updated = reservation.update({
        nameKana: '新しいカナ',
        gender: '女性',
        birthDate: new Date('2000-12-25'),
        referralSource: 'その他',
        referralSourceOther: '知人の紹介',
        purpose: 'その他',
        purposeOther: 'カスタム目的',
      });

      expect(updated.nameKana).toBe('新しいカナ');
      expect(updated.gender).toBe('女性');
      expect(updated.birthDate).toEqual(new Date('2000-12-25'));
      expect(updated.referralSource).toBe('その他');
      expect(updated.referralSourceOther).toBe('知人の紹介');
      expect(updated.purpose).toBe('その他');
      expect(updated.purposeOther).toBe('カスタム目的');
    });

    it('should update multiple fields at once', () => {
      const reservation = Reservation.create(mockProps);
      const updated = reservation.update({
        participantCount: 3,
        status: ReservationStatus.COMPLETED,
        selectedOptions: { note: 'Updated' },
      });

      expect(updated.participantCount).toBe(3);
      expect(updated.status).toBe(ReservationStatus.COMPLETED);
      expect(updated.selectedOptions).toEqual({ note: 'Updated' });
    });
  });

  describe('cancel', () => {
    it('should change status to CANCELLED', () => {
      const reservation = Reservation.create(mockProps);
      const cancelled = reservation.cancel();

      expect(cancelled.status).toBe(ReservationStatus.CANCELLED);
      expect(cancelled.id).toBe(reservation.id);
      expect(cancelled.participantCount).toBe(reservation.participantCount);
      expect(cancelled.updatedAt.getTime()).toBeGreaterThanOrEqual(reservation.updatedAt.getTime());
    });

    it('should preserve all other fields', () => {
      const reservation = Reservation.create({
        ...mockProps,
        selectedOptions: { note: 'Test' },
      });
      const cancelled = reservation.cancel();

      expect(cancelled.sessionId).toBe(reservation.sessionId);
      expect(cancelled.customerId).toBe(reservation.customerId);
      expect(cancelled.name).toBe(reservation.name);
      expect(cancelled.email).toBe(reservation.email);
      expect(cancelled.selectedOptions).toEqual(reservation.selectedOptions);
      expect(cancelled.nameKana).toBe(reservation.nameKana);
      expect(cancelled.gender).toBe(reservation.gender);
      expect(cancelled.birthDate).toEqual(reservation.birthDate);
      expect(cancelled.referralSource).toBe(reservation.referralSource);
      expect(cancelled.purpose).toBe(reservation.purpose);
    });
  });

  describe('complete', () => {
    it('should change status to COMPLETED', () => {
      const reservation = Reservation.create(mockProps);
      const completed = reservation.complete();

      expect(completed.status).toBe(ReservationStatus.COMPLETED);
      expect(completed.id).toBe(reservation.id);
      expect(completed.participantCount).toBe(reservation.participantCount);
      expect(completed.updatedAt.getTime()).toBeGreaterThanOrEqual(reservation.updatedAt.getTime());
    });

    it('should preserve all other fields', () => {
      const reservation = Reservation.create({
        ...mockProps,
        selectedOptions: { note: 'Test' },
      });
      const completed = reservation.complete();

      expect(completed.sessionId).toBe(reservation.sessionId);
      expect(completed.customerId).toBe(reservation.customerId);
      expect(completed.selectedOptions).toEqual(reservation.selectedOptions);
    });
  });

  describe('noShow', () => {
    it('should change status to NO_SHOW', () => {
      const reservation = Reservation.create(mockProps);
      const noShow = reservation.noShow();

      expect(noShow.status).toBe(ReservationStatus.NO_SHOW);
      expect(noShow.id).toBe(reservation.id);
      expect(noShow.participantCount).toBe(reservation.participantCount);
      expect(noShow.updatedAt.getTime()).toBeGreaterThanOrEqual(reservation.updatedAt.getTime());
    });

    it('should preserve all other fields', () => {
      const reservation = Reservation.create({
        ...mockProps,
        selectedOptions: { note: 'Test' },
      });
      const noShow = reservation.noShow();

      expect(noShow.sessionId).toBe(reservation.sessionId);
      expect(noShow.customerId).toBe(reservation.customerId);
      expect(noShow.selectedOptions).toEqual(reservation.selectedOptions);
    });
  });
});
