import { renderHook, waitFor } from '@testing-library/react';
import { useBookingSession } from './useBookingSession';
import {
  generalControllerGetCourses,
  generalControllerGetSession,
} from '@/api/generated/general/general';

jest.mock('@/api/generated/general/general', () => ({
  generalControllerGetCourses: jest.fn(),
  generalControllerGetSession: jest.fn(),
}));

describe('useBookingSession', () => {
  const mockOrganizationCode = 'org1';
  const mockStoreCode = 'store1';
  const mockSessionId = 'session-1';
  const mockCourseId = 'course-1';

  const mockSession = {
    id: mockSessionId,
    courseId: mockCourseId,
    storeId: 'store-1',
    startAt: '2024-01-01T10:00:00Z',
    endAt: '2024-01-01T11:00:00Z',
    capacity: 10,
    courseName: 'Test Course',
    storeName: 'Test Store',
  };

  const mockCourse = {
    id: mockCourseId,
    name: 'Test Course',
    reservationFormFields: [
      {
        label: 'Test Field',
        type: 'text',
        required: true,
        options: '',
      },
    ],
    showName: true,
    showNameKana: false,
    showGender: false,
    showBirthDate: false,
    showPhone: true,
    showNotes: true,
    showReferralSource: false,
    showPurpose: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch session and course data successfully', async () => {
    (generalControllerGetSession as jest.Mock).mockResolvedValue(mockSession);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    expect(result.current.loading).toBe(true);
    expect(result.current.session).toBe(null);
    expect(result.current.course).toBe(null);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toEqual({
      ...mockSession,
      courseName: 'Test Course',
      storeName: 'Test Store',
      courseId: mockCourseId,
      storeId: 'store-1',
    });
    expect(result.current.course).toEqual({
      bookingPageDescription: undefined,
      reservationFormFields: [
        {
          label: 'Test Field',
          type: 'text',
          required: true,
          options: '',
        },
      ],
      showName: true,
      showNameKana: false,
      showGender: false,
      showBirthDate: false,
      showPhone: true,
      showNotes: true,
      showReferralSource: false,
      showPurpose: false,
    });
    expect(result.current.error).toBe(null);
  });

  it('should handle session not found', async () => {
    const error = new Error('Not Found');
    (error as any).response = { status: 404 };
    (generalControllerGetSession as jest.Mock).mockRejectedValue(error);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, 'non-existent-session'),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toBe(null);
    expect(result.current.course).toBe(null);
    expect(result.current.error).toBe('予約枠が見つかりませんでした');
  });

  it('should handle course without reservationFormFields', async () => {
    const courseWithoutFields = {
      id: mockCourseId,
      name: 'Test Course',
    };

    (generalControllerGetSession as jest.Mock).mockResolvedValue(mockSession);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([courseWithoutFields]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toBeTruthy();
    expect(result.current.course).toEqual({
      bookingPageDescription: undefined,
      reservationFormFields: undefined,
      showName: undefined,
      showNameKana: undefined,
      showGender: undefined,
      showBirthDate: undefined,
      showPhone: undefined,
      showNotes: undefined,
      showReferralSource: undefined,
      showPurpose: undefined,
    });
    expect(result.current.error).toBe(null);
  });

  it('should handle API error', async () => {
    (generalControllerGetSession as jest.Mock).mockRejectedValue(new Error('API Error'));
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toBe(null);
    expect(result.current.course).toBe(null);
    expect(result.current.error).toBe('データの取得に失敗しました');
  });

  it('should handle missing courseName and storeName in session', async () => {
    const sessionWithoutNames = {
      id: mockSessionId,
      courseId: mockCourseId,
      storeId: 'store-1',
      startAt: '2024-01-01T10:00:00Z',
      endAt: '2024-01-01T11:00:00Z',
      capacity: 10,
    };

    (generalControllerGetSession as jest.Mock).mockResolvedValue(sessionWithoutNames);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toEqual({
      ...sessionWithoutNames,
      courseName: '',
      storeName: '',
      courseId: mockCourseId,
      storeId: 'store-1',
    });
  });

  it('should handle course with empty reservationFormFields', async () => {
    const courseWithEmptyFields = {
      id: mockCourseId,
      name: 'Test Course',
      reservationFormFields: [],
    };

    (generalControllerGetSession as jest.Mock).mockResolvedValue(mockSession);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([courseWithEmptyFields]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toBeTruthy();
    // Empty array results in reservationFormFields: undefined
    expect(result.current.course).toEqual({
      bookingPageDescription: undefined,
      reservationFormFields: undefined,
      showName: undefined,
      showNameKana: undefined,
      showGender: undefined,
      showBirthDate: undefined,
      showPhone: undefined,
      showNotes: undefined,
      showReferralSource: undefined,
      showPurpose: undefined,
    });
  });

  it('should handle course with missing reservationFormFields property', async () => {
    const courseWithoutFields = {
      id: mockCourseId,
      name: 'Test Course',
    };

    (generalControllerGetSession as jest.Mock).mockResolvedValue(mockSession);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([courseWithoutFields]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toBeTruthy();
    expect(result.current.course).toEqual({
      bookingPageDescription: undefined,
      reservationFormFields: undefined,
      showName: undefined,
      showNameKana: undefined,
      showGender: undefined,
      showBirthDate: undefined,
      showPhone: undefined,
      showNotes: undefined,
      showReferralSource: undefined,
      showPurpose: undefined,
    });
  });

  it('should handle session with missing courseId and storeId', async () => {
    const sessionWithoutIds = {
      id: mockSessionId,
      startAt: '2024-01-01T10:00:00Z',
      endAt: '2024-01-01T11:00:00Z',
      capacity: 10,
      courseName: 'Test Course',
      storeName: 'Test Store',
      // courseId and storeId are missing
    };

    (generalControllerGetSession as jest.Mock).mockResolvedValue(sessionWithoutIds);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.session).toEqual({
      ...sessionWithoutIds,
      courseName: 'Test Course',
      storeName: 'Test Store',
      courseId: '', // Should fallback to empty string
      storeId: '', // Should fallback to empty string
    });
  });

  it('should handle reservationFormFields with missing properties', async () => {
    const courseWithIncompleteFields = {
      id: mockCourseId,
      name: 'Test Course',
      reservationFormFields: [
        {
          // label is missing
          // type is missing
          // required is missing
          options: 'Option1,Option2',
        },
      ],
    };

    (generalControllerGetSession as jest.Mock).mockResolvedValue(mockSession);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([courseWithIncompleteFields]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.course).toEqual({
      bookingPageDescription: undefined,
      reservationFormFields: [
        {
          label: '', // Should fallback to empty string
          type: 'text', // Should fallback to 'text'
          required: false, // Should fallback to false
          options: 'Option1,Option2',
        },
      ],
      showName: undefined,
      showNameKana: undefined,
      showGender: undefined,
      showBirthDate: undefined,
      showPhone: undefined,
      showNotes: undefined,
      showReferralSource: undefined,
      showPurpose: undefined,
    });
  });

  it('should handle reservationFormFields with null values', async () => {
    const courseWithNullFields = {
      id: mockCourseId,
      name: 'Test Course',
      reservationFormFields: [
        {
          label: null,
          type: null,
          required: null,
          options: null,
        },
      ],
    };

    (generalControllerGetSession as jest.Mock).mockResolvedValue(mockSession);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([courseWithNullFields]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.course).toEqual({
      bookingPageDescription: undefined,
      reservationFormFields: [
        {
          label: '', // Should fallback to empty string
          type: 'text', // Should fallback to 'text'
          required: false, // Should fallback to false
          options: '', // Should fallback to empty string
        },
      ],
      showName: undefined,
      showNameKana: undefined,
      showGender: undefined,
      showBirthDate: undefined,
      showPhone: undefined,
      showNotes: undefined,
      showReferralSource: undefined,
      showPurpose: undefined,
    });
  });

  it('should pass show* fields from course to BookingCourse', async () => {
    const courseWithShowFields = {
      id: mockCourseId,
      name: 'Test Course',
      reservationFormFields: [],
      showName: true,
      showNameKana: true,
      showGender: true,
      showBirthDate: true,
      showPhone: false,
      showNotes: false,
      showReferralSource: true,
      showPurpose: true,
    };

    (generalControllerGetSession as jest.Mock).mockResolvedValue(mockSession);
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([courseWithShowFields]);

    const { result } = renderHook(() =>
      useBookingSession(mockOrganizationCode, mockStoreCode, mockSessionId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.course).toEqual({
      bookingPageDescription: undefined,
      reservationFormFields: undefined,
      showName: true,
      showNameKana: true,
      showGender: true,
      showBirthDate: true,
      showPhone: false,
      showNotes: false,
      showReferralSource: true,
      showPurpose: true,
    });
  });
});
