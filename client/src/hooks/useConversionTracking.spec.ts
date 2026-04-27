import { renderHook } from '@testing-library/react';
import { useConversionTracking } from './useConversionTracking';
import { PublicStore } from '@/lib/public-store-types';
import {
  PublicReservationResponseDto,
  PublicReservationResponseDtoStatus,
  PublicCourseResponseDto,
} from '@/api/model';

describe('useConversionTracking', () => {
  const mockGtag = jest.fn();
  const mockFbq = jest.fn();
  let mockDataLayer: any[];

  const makeStore = (overrides?: Partial<PublicStore>): PublicStore => ({
    id: 'store-1',
    code: 'store1',
    name: 'Test Store',
    ga4MeasurementId: 'G-XXXXXXXXXX',
    gtmContainerId: 'GTM-XXXXXXX',
    metaPixelId: '1234567890',
    ...overrides,
  });

  const makeReservation = (
    overrides?: Partial<PublicReservationResponseDto>,
  ): PublicReservationResponseDto => ({
    id: 'res-1',
    sessionId: 'session-1',
    email: 'test@example.com',
    isOptIn: false,
    scheduleId: 'schedule-1',
    courseId: 'course-1',
    courseName: 'Test Course',
    storeId: 'store-1',
    storeName: 'Test Store',
    organizationId: 'org-1',
    participantCount: 2,
    status: PublicReservationResponseDtoStatus.NEW,
    confirmationCode: 'ABC123',
    sessionStartAt: '2025-01-15T10:00:00Z',
    sessionEndAt: '2025-01-15T11:00:00Z',
    createdAt: '2025-01-10T00:00:00Z',
    updatedAt: '2025-01-10T00:00:00Z',
    ...overrides,
  });

  const makeCourse = (overrides?: Partial<PublicCourseResponseDto>): PublicCourseResponseDto => ({
    id: 'course-1',
    name: 'Test Course',
    description: 'A test course',
    storeId: 'store-1',
    rank: 1,
    capacity: 10,
    duration: 60,
    basePrice: 5000,
    isActive: true,
    isCancellable: true,
    ...overrides,
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockDataLayer = [];
    window.gtag = mockGtag;
    window.dataLayer = mockDataLayer;
    window.fbq = mockFbq;
  });

  afterEach(() => {
    delete window.gtag;
    delete window.dataLayer;
    delete window.fbq;
  });

  it('should fire all tracking events with correct payloads', () => {
    const store = makeStore();
    const reservation = makeReservation();
    const course = makeCourse();

    renderHook(() => useConversionTracking({ store, reservation, course, isReady: true }));

    // GA4
    expect(mockGtag).toHaveBeenCalledWith('event', 'purchase', {
      transaction_id: 'res-1',
      value: 10000,
      currency: 'JPY',
      items: [
        {
          item_id: 'course-1',
          item_name: 'Test Course',
          price: 5000,
          quantity: 2,
        },
      ],
    });

    // GTM
    expect(mockDataLayer).toHaveLength(1);
    expect(mockDataLayer[0]).toEqual({
      event: 'booking_complete',
      ecommerce: {
        transaction_id: 'res-1',
        value: 10000,
        currency: 'JPY',
        items: [
          {
            item_id: 'course-1',
            item_name: 'Test Course',
            price: 5000,
            quantity: 2,
          },
        ],
      },
      booking: {
        reservationId: 'res-1',
        courseName: 'Test Course',
        courseId: 'course-1',
        storeName: 'Test Store',
        participantCount: 2,
        sessionStartAt: '2025-01-15T10:00:00Z',
        sessionEndAt: '2025-01-15T11:00:00Z',
      },
    });

    // Meta Pixel
    expect(mockFbq).toHaveBeenCalledWith('track', 'Schedule', {
      content_name: 'Test Course',
      content_ids: ['course-1'],
      content_type: 'product',
      value: 10000,
      currency: 'JPY',
      num_items: 2,
    });
  });

  it('should not fire when store is null', () => {
    renderHook(() =>
      useConversionTracking({
        store: null,
        reservation: makeReservation(),
        course: makeCourse(),
        isReady: true,
      }),
    );

    expect(mockGtag).not.toHaveBeenCalled();
    expect(mockDataLayer).toHaveLength(0);
    expect(mockFbq).not.toHaveBeenCalled();
  });

  it('should not fire when reservation is null', () => {
    renderHook(() =>
      useConversionTracking({
        store: makeStore(),
        reservation: null,
        course: makeCourse(),
        isReady: true,
      }),
    );

    expect(mockGtag).not.toHaveBeenCalled();
    expect(mockDataLayer).toHaveLength(0);
    expect(mockFbq).not.toHaveBeenCalled();
  });

  it('should not fire when both store and reservation are null', () => {
    renderHook(() =>
      useConversionTracking({ store: null, reservation: null, course: null, isReady: true }),
    );

    expect(mockGtag).not.toHaveBeenCalled();
    expect(mockDataLayer).toHaveLength(0);
    expect(mockFbq).not.toHaveBeenCalled();
  });

  it('should not fire when isReady is false', () => {
    renderHook(() =>
      useConversionTracking({
        store: makeStore(),
        reservation: makeReservation(),
        course: makeCourse(),
        isReady: false,
      }),
    );

    expect(mockGtag).not.toHaveBeenCalled();
    expect(mockDataLayer).toHaveLength(0);
    expect(mockFbq).not.toHaveBeenCalled();
  });

  it('should not fire twice on re-render', () => {
    const store = makeStore();
    const reservation = makeReservation();
    const course = makeCourse();

    const { rerender } = renderHook(
      ({
        store: s,
        reservation: r,
        course: c,
        isReady,
      }: {
        store: PublicStore;
        reservation: PublicReservationResponseDto;
        course: PublicCourseResponseDto;
        isReady: boolean;
      }) => useConversionTracking({ store: s, reservation: r, course: c, isReady }),
      { initialProps: { store, reservation, course, isReady: true } },
    );

    // Pass new object references to force effect re-execution
    rerender({
      store: { ...store },
      reservation: { ...reservation },
      course: { ...course },
      isReady: true,
    });

    expect(mockGtag).toHaveBeenCalledTimes(1);
    expect(mockDataLayer).toHaveLength(1);
    expect(mockFbq).toHaveBeenCalledTimes(1);
  });

  it('should skip GA4 when ga4MeasurementId is not set', () => {
    const store = makeStore({ ga4MeasurementId: null });
    renderHook(() =>
      useConversionTracking({
        store,
        reservation: makeReservation(),
        course: makeCourse(),
        isReady: true,
      }),
    );

    expect(mockGtag).not.toHaveBeenCalled();
    expect(mockDataLayer).toHaveLength(1);
    expect(mockFbq).toHaveBeenCalledTimes(1);
  });

  it('should skip GTM when gtmContainerId is not set', () => {
    const store = makeStore({ gtmContainerId: null });
    renderHook(() =>
      useConversionTracking({
        store,
        reservation: makeReservation(),
        course: makeCourse(),
        isReady: true,
      }),
    );

    expect(mockGtag).toHaveBeenCalledTimes(1);
    expect(mockDataLayer).toHaveLength(0);
    expect(mockFbq).toHaveBeenCalledTimes(1);
  });

  it('should skip Meta Pixel when metaPixelId is not set', () => {
    const store = makeStore({ metaPixelId: null });
    renderHook(() =>
      useConversionTracking({
        store,
        reservation: makeReservation(),
        course: makeCourse(),
        isReady: true,
      }),
    );

    expect(mockGtag).toHaveBeenCalledTimes(1);
    expect(mockDataLayer).toHaveLength(1);
    expect(mockFbq).not.toHaveBeenCalled();
  });

  it('should skip GA4 when window.gtag is undefined', () => {
    delete window.gtag;
    renderHook(() =>
      useConversionTracking({
        store: makeStore(),
        reservation: makeReservation(),
        course: makeCourse(),
        isReady: true,
      }),
    );

    expect(mockGtag).not.toHaveBeenCalled();
    expect(mockDataLayer).toHaveLength(1);
    expect(mockFbq).toHaveBeenCalledTimes(1);
  });

  it('should skip GTM when window.dataLayer is undefined', () => {
    delete window.dataLayer;
    renderHook(() =>
      useConversionTracking({
        store: makeStore(),
        reservation: makeReservation(),
        course: makeCourse(),
        isReady: true,
      }),
    );

    expect(mockGtag).toHaveBeenCalledTimes(1);
    expect(mockFbq).toHaveBeenCalledTimes(1);
  });

  it('should skip Meta Pixel when window.fbq is undefined', () => {
    delete window.fbq;
    renderHook(() =>
      useConversionTracking({
        store: makeStore(),
        reservation: makeReservation(),
        course: makeCourse(),
        isReady: true,
      }),
    );

    expect(mockGtag).toHaveBeenCalledTimes(1);
    expect(mockDataLayer).toHaveLength(1);
    expect(mockFbq).not.toHaveBeenCalled();
  });

  it('should fire with value=0 when course is null', () => {
    const store = makeStore();
    const reservation = makeReservation();

    renderHook(() => useConversionTracking({ store, reservation, course: null, isReady: true }));

    expect(mockGtag).toHaveBeenCalledWith('event', 'purchase', {
      transaction_id: 'res-1',
      value: 0,
      currency: 'JPY',
      items: [
        {
          item_id: 'course-1',
          item_name: 'Test Course',
          price: 0,
          quantity: 2,
        },
      ],
    });

    expect(mockDataLayer[0]).toMatchObject({
      event: 'booking_complete',
      ecommerce: { value: 0 },
    });

    expect(mockFbq).toHaveBeenCalledWith(
      'track',
      'Schedule',
      expect.objectContaining({ value: 0 }),
    );
  });

  it('should fire when data arrives after initial null render', () => {
    const store = makeStore();
    const reservation = makeReservation();
    const course = makeCourse();

    const { rerender } = renderHook(
      ({
        store: s,
        reservation: r,
        course: c,
        isReady,
      }: {
        store: PublicStore | null;
        reservation: PublicReservationResponseDto | null;
        course: PublicCourseResponseDto | null;
        isReady: boolean;
      }) => useConversionTracking({ store: s, reservation: r, course: c, isReady }),
      {
        initialProps: {
          store: null as PublicStore | null,
          reservation: null as PublicReservationResponseDto | null,
          course: null as PublicCourseResponseDto | null,
          isReady: false,
        },
      },
    );

    expect(mockGtag).not.toHaveBeenCalled();
    expect(mockDataLayer).toHaveLength(0);
    expect(mockFbq).not.toHaveBeenCalled();

    rerender({ store, reservation, course, isReady: true });

    expect(mockGtag).toHaveBeenCalledTimes(1);
    expect(mockDataLayer).toHaveLength(1);
    expect(mockFbq).toHaveBeenCalledTimes(1);
  });

  it('should not fire while isReady transitions from false to true without data', () => {
    const { rerender } = renderHook(
      ({
        store: s,
        reservation: r,
        course: c,
        isReady,
      }: {
        store: PublicStore | null;
        reservation: PublicReservationResponseDto | null;
        course: PublicCourseResponseDto | null;
        isReady: boolean;
      }) => useConversionTracking({ store: s, reservation: r, course: c, isReady }),
      {
        initialProps: {
          store: null as PublicStore | null,
          reservation: null as PublicReservationResponseDto | null,
          course: null as PublicCourseResponseDto | null,
          isReady: false,
        },
      },
    );

    rerender({
      store: null as PublicStore | null,
      reservation: null as PublicReservationResponseDto | null,
      course: null as PublicCourseResponseDto | null,
      isReady: true,
    });

    expect(mockGtag).not.toHaveBeenCalled();
    expect(mockDataLayer).toHaveLength(0);
    expect(mockFbq).not.toHaveBeenCalled();
  });

  it('should calculate value as basePrice * participantCount', () => {
    const store = makeStore();
    const reservation = makeReservation({ participantCount: 5 });
    const course = makeCourse({ basePrice: 3000 });

    renderHook(() => useConversionTracking({ store, reservation, course, isReady: true }));

    expect(mockGtag).toHaveBeenCalledWith(
      'event',
      'purchase',
      expect.objectContaining({ value: 15000 }),
    );

    expect(mockDataLayer[0].ecommerce).toMatchObject({ value: 15000 });

    expect(mockFbq).toHaveBeenCalledWith(
      'track',
      'Schedule',
      expect.objectContaining({ value: 15000 }),
    );
  });

  it('should use reservation courseId/courseName when course is null', () => {
    const store = makeStore();
    const reservation = makeReservation({
      courseId: 'fallback-course-id',
      courseName: 'Fallback Course Name',
    });

    renderHook(() => useConversionTracking({ store, reservation, course: null, isReady: true }));

    expect(mockGtag).toHaveBeenCalledWith(
      'event',
      'purchase',
      expect.objectContaining({
        items: [
          expect.objectContaining({
            item_id: 'fallback-course-id',
            item_name: 'Fallback Course Name',
          }),
        ],
      }),
    );

    expect(mockDataLayer[0].booking).toMatchObject({
      courseId: 'fallback-course-id',
      courseName: 'Fallback Course Name',
    });

    expect(mockFbq).toHaveBeenCalledWith(
      'track',
      'Schedule',
      expect.objectContaining({
        content_name: 'Fallback Course Name',
        content_ids: ['fallback-course-id'],
      }),
    );
  });

  it('should not include confirmationCode in GTM dataLayer', () => {
    renderHook(() =>
      useConversionTracking({
        store: makeStore(),
        reservation: makeReservation(),
        course: makeCourse(),
        isReady: true,
      }),
    );

    expect(mockDataLayer[0].booking).not.toHaveProperty('confirmationCode');
  });
});
