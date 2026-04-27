import { buildReservationEmailVariables } from './reservation-email-variables.util';
import { Reservation, ReservationStatus } from './reservation.entity';
import { Course } from '../course/course.entity';
import { Organization } from '../organization/organization.entity';
import { Store } from '../store/store.entity';
import { Session } from '../session/session.entity';

describe('reservation-email-variables.util', () => {
  const createReservation = (overrides?: Partial<Reservation>): Reservation => {
    return Reservation.reconstitute({
      id: 'reservation-1',
      name: 'Test User',
      email: 'test@example.com',
      phone: '090-1234-5678',
      customerId: 'customer-1',
      participantCount: 2,
      confirmationCode: 'ABC123',
      courseId: 'course-1',
      sessionId: 'session-1',
      scheduleId: 'schedule-1',
      storeId: 'store-1',
      organizationId: 'org-1',
      status: ReservationStatus.NEW,
      isOptIn: true,
      selectedOptions: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    });
  };

  const createCourse = (overrides?: Partial<Course>): Course => {
    return Course.reconstitute({
      id: 'course-1',
      name: 'Test Course',
      description: 'Test Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      organizationId: 'org-1',
      isActive: true,
      isCancellable: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    });
  };

  const createStore = (overrides?: Partial<Store>): Store => {
    return Store.reconstitute({
      id: 'store-1',
      name: 'Test Store',
      code: 'test-store',
      organizationId: 'org-1',
      address: 'Test Address',
      phone: '03-1234-5678',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    });
  };

  const createOrganization = (overrides?: Partial<Organization>): Organization => {
    return Organization.reconstitute({
      id: 'org-1',
      name: 'Test Organization',
      code: 'test-org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    });
  };

  const createSession = (overrides?: Partial<Session>): Session => {
    const startTime = new Date('2024-01-15T10:00:00Z');
    const endTime = new Date('2024-01-15T11:00:00Z');
    return Session.reconstitute({
      id: 'session-1',
      scheduleId: 'schedule-1',
      courseId: 'course-1',
      startAt: startTime,
      endAt: endTime,
      storeId: 'store-1',
      organizationId: 'org-1',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    });
  };

  describe('buildReservationEmailVariables', () => {
    it('should build email variables with all fields', () => {
      const reservation = createReservation({
        notes: 'Reservation Notes',
        nameKana: 'テスト ユーザー',
        gender: '男性',
        birthDate: new Date('1990-01-15'),
        age: 34,
        referralSource: 'Google検索',
        referralSourceOther: undefined,
        purpose: 'ダイエット・減量',
        purposeOther: undefined,
      });
      const course = createCourse({
        requirements: 'Test Requirements',
        itemsToBring: 'Test Items',
        notes: 'Test Notes',
      });
      const store = createStore({
        address: 'Test Address',
        phone: '03-1234-5678',
      });
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      // 顧客情報
      expect(variables.customerName).toBe('Test User');
      expect(variables.customerNameKana).toBe('テスト ユーザー');
      expect(variables.customerEmail).toBe('test@example.com');
      expect(variables.customerPhone).toBe('090-1234-5678');
      expect(variables.customerGender).toBe('男性');
      expect(variables.customerBirthDate).toContain('1990');
      expect(variables.customerAge).toBe('34歳');
      expect(variables.referralSource).toBe('Google検索');
      expect(variables.referralSourceOther).toBe('');
      expect(variables.purpose).toBe('ダイエット・減量');
      expect(variables.purposeOther).toBe('');
      // 予約情報
      expect(variables.reservationId).toBe('reservation-1');
      expect(variables.participantCount).toBe('2');
      expect(variables.confirmationCode).toBe('ABC123');
      expect(variables.confirmationUrl).toContain('reservation-1');
      expect(variables.confirmationUrl).toContain('ABC123');
      expect(variables.confirmationUrl).toContain(
        '/test-org/test-store/reservations/reservation-1',
      );
      expect(variables.reservationNotes).toBe('Reservation Notes');
      expect(variables.isOptIn).toBe('受け取る');
      // 日時情報
      expect(variables.reservationDate).toContain('2024');
      expect(variables.startTime).toBe('19:00'); // UTC+9
      expect(variables.endTime).toBe('20:00'); // UTC+9
      // コース情報
      expect(variables.courseName).toBe('Test Course');
      expect(variables.requirements).toBe('Test Requirements');
      expect(variables.itemsToBring).toBe('Test Items');
      expect(variables.courseNotes).toBe('Test Notes');
      // 店舗情報
      expect(variables.storeName).toBe('Test Store');
      expect(variables.storeAddress).toBe('Test Address');
      expect(variables.storePhone).toBe('03-1234-5678');
      // 組織情報
      expect(variables.orgName).toBe('Test Organization');
    });

    it('should build email variables without organization', () => {
      const reservation = createReservation();
      const course = createCourse();
      const store = createStore();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization: null,
        session,
      });

      expect(variables.orgName).toBe('');
      expect(variables.confirmationUrl).toBe('');
    });

    it('should handle isOptIn false', () => {
      const reservation = createReservation({ isOptIn: false });
      const course = createCourse();
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.isOptIn).toBe('受け取らない');
    });

    it('should handle empty phone and notes', () => {
      const reservation = createReservation({ phone: undefined, notes: undefined });
      const course = createCourse();
      const store = createStore({ address: undefined, phone: undefined });
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.customerPhone).toBe('');
      expect(variables.customerNameKana).toBe('');
      expect(variables.customerGender).toBe('');
      expect(variables.customerBirthDate).toBe('');
      expect(variables.customerAge).toBe('');
      expect(variables.referralSource).toBe('');
      expect(variables.referralSourceOther).toBe('');
      expect(variables.purpose).toBe('');
      expect(variables.purposeOther).toBe('');
      expect(variables.reservationNotes).toBe('');
      expect(variables.storeAddress).toBe('');
      expect(variables.storePhone).toBe('');
    });

    it('should build email variables with empty optional course fields', () => {
      const reservation = createReservation();
      const course = createCourse({
        requirements: undefined,
        itemsToBring: undefined,
        notes: undefined,
      });
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.requirements).toBe('');
      expect(variables.itemsToBring).toBe('');
      expect(variables.courseNotes).toBe('');
    });

    it('should format selectedOptions when present', () => {
      const reservation = createReservation({
        selectedOptions: {
          緊急連絡先: '090-9999-9999',
          備考: 'Test note',
        },
      });
      const course = createCourse();
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.selectedOptions).toContain('【追加入力情報】');
      expect(variables.selectedOptions).toContain('緊急連絡先: 090-9999-9999');
      expect(variables.selectedOptions).toContain('備考: Test note');
    });

    it('should format selectedOptions with null values', () => {
      const reservation = createReservation({
        selectedOptions: {
          field1: 'value1',
          field2: null,
          field3: undefined,
        },
      });
      const course = createCourse();
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.selectedOptions).toContain('field1: value1');
      expect(variables.selectedOptions).toContain('field2: -');
      expect(variables.selectedOptions).toContain('field3: -');
    });

    it('should format selectedOptions with object values', () => {
      const reservation = createReservation({
        selectedOptions: {
          simple: 'value',
          object: { key: 'value', nested: { data: 123 } },
        },
      });
      const course = createCourse();
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.selectedOptions).toContain('simple: value');
      expect(variables.selectedOptions).toContain('object:');
      expect(variables.selectedOptions).toContain('"key": "value"');
    });

    it('should return empty string for selectedOptions when not present', () => {
      const reservation = createReservation({
        selectedOptions: undefined,
      });
      const course = createCourse();
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.selectedOptions).toBe('');
    });

    it('should return empty string for selectedOptions when empty object', () => {
      const reservation = createReservation({
        selectedOptions: {},
      });
      const course = createCourse();
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.selectedOptions).toBe('');
    });

    it('should use CLIENT_URL from environment variable', () => {
      const originalSiteUrl = process.env.CLIENT_URL;
      process.env.CLIENT_URL = 'https://example.com';

      const reservation = createReservation();
      const course = createCourse();
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.confirmationUrl).toContain('https://example.com');

      process.env.CLIENT_URL = originalSiteUrl;
    });

    it('should return empty string for customerName when reservation.name is undefined', () => {
      const reservation = createReservation({ name: undefined });
      const course = createCourse();
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.customerName).toBe('');
    });

    it('should use empty string for CLIENT_URL when not set', () => {
      const originalSiteUrl = process.env.CLIENT_URL;
      delete process.env.CLIENT_URL;

      const reservation = createReservation();
      const course = createCourse();
      const store = createStore();
      const organization = createOrganization();
      const session = createSession();

      const variables = buildReservationEmailVariables({
        reservation,
        course,
        store,
        organization,
        session,
      });

      expect(variables.confirmationUrl).toContain(
        '/test-org/test-store/reservations/reservation-1?confirmationCode=ABC123',
      );

      if (originalSiteUrl) {
        process.env.CLIENT_URL = originalSiteUrl;
      }
    });
  });
});
