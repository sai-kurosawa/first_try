import { renderHook, waitFor, act } from '@testing-library/react';
import { useStoreCalendarData } from './useStoreCalendarData';
import {
  generalControllerGetSessions,
  generalControllerGetCourses,
} from '@/api/generated/general/general';

jest.mock('@/api/generated/general/general', () => ({
  generalControllerGetSessions: jest.fn(),
  generalControllerGetCourses: jest.fn(),
}));

describe('useStoreCalendarData', () => {
  const mockOrganizationCode = 'org1';
  const mockStoreCode = 'store1';
  const mockStoreId = 'store-1';

  const mockCourse = {
    id: 'course-1',
    name: 'Test Course',
    categoryId: 'category-1',
    categoryName: 'Test Category',
    description: 'Test Description',
    imageUrl: '/images/course.jpg',
    videoUrl: '/videos/course.mp4',
  };

  const mockSession = {
    id: 'session-1',
    courseId: 'course-1',
    startAt: '2024-01-01T10:00:00Z',
    endAt: '2024-01-01T11:00:00Z',
    courseName: 'Test Course',
    storeName: 'Test Store',
    currentParticipantCount: 5,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch courses and sessions successfully', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    expect(result.current.loading).toBe(true);
    expect(result.current.courses).toEqual([]);
    expect(result.current.sessions).toEqual([]);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.courses).toHaveLength(1);
    expect(result.current.courses[0]).toEqual({
      id: 'course-1',
      name: 'Test Course',
      categoryId: 'category-1',
      categoryName: 'Test Category',
      description: 'Test Description',
      imageUrl: '/images/course.jpg',
      videoUrl: '/videos/course.mp4',
    });
    expect(result.current.sessions).toHaveLength(1);
    expect(result.current.selectedCourseId).toBe('course-1');
    expect(result.current.error).toBe(null);
  });

  it('should select initial course when initialCourseId is provided', async () => {
    const course2 = {
      id: 'course-2',
      name: 'Course 2',
      categoryId: 'category-2',
      categoryName: 'Category 2',
    };

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse, course2]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId, 'course-2'),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.selectedCourseId).toBe('course-2');
    expect(generalControllerGetSessions).toHaveBeenCalledWith(
      mockOrganizationCode,
      mockStoreCode,
      expect.objectContaining({
        courseId: 'course-2',
      }),
    );
  });

  it('should select first course when initialCourseId is invalid', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId, 'invalid-course-id'),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.selectedCourseId).toBe('course-1');
  });

  it('should extract categories from courses', async () => {
    const courseWithCategory = {
      ...mockCourse,
      categoryId: 'category-1',
      categoryName: 'Test Category',
    };
    const courseWithoutCategory = {
      id: 'course-2',
      name: 'Course 2',
    };

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([
      courseWithCategory,
      courseWithoutCategory,
    ]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.categories).toHaveLength(1);
    expect(result.current.categories[0]).toEqual({
      id: 'category-1',
      name: 'Test Category',
    });
  });

  it('should not add duplicate categories', async () => {
    const course1 = {
      id: 'course-1',
      name: 'Course 1',
      categoryId: 'category-1',
      categoryName: 'Category 1',
    };
    const course2 = {
      id: 'course-2',
      name: 'Course 2',
      categoryId: 'category-1',
      categoryName: 'Category 1',
    };

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([course1, course2]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.categories).toHaveLength(1);
  });

  it('should filter sessions by selectedCourseId', async () => {
    const session1 = { ...mockSession, id: 'session-1', courseId: 'course-1' };
    const session2 = { ...mockSession, id: 'session-2', courseId: 'course-2' };

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([
      { ...mockCourse, id: 'course-1' },
      { ...mockCourse, id: 'course-2', name: 'Course 2' },
    ]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([session1, session2]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.filteredSessions).toHaveLength(1);
    expect(result.current.filteredSessions[0].id).toBe('session-1');

    act(() => {
      result.current.setSelectedCourseId('course-2');
    });

    await waitFor(() => {
      expect(result.current.filteredSessions).toHaveLength(1);
      expect(result.current.filteredSessions[0].id).toBe('session-2');
    });
  });

  it('should return empty filteredSessions when selectedCourseId is empty', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.filteredSessions).toHaveLength(0);
  });

  it('should handle API error', async () => {
    (generalControllerGetCourses as jest.Mock).mockRejectedValue(new Error('API Error'));
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toContain('データの取得に失敗しました');
  });

  it('should handle API error with response.data.message', async () => {
    const apiError = {
      response: {
        data: {
          message: 'Server Error Message',
        },
      },
    };
    (generalControllerGetCourses as jest.Mock).mockRejectedValue(apiError);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toContain('Server Error Message');
  });

  it('should handle API error without message (unknown error)', async () => {
    const apiError = {};
    (generalControllerGetCourses as jest.Mock).mockRejectedValue(apiError);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toContain('不明なエラー');
  });

  it('should refetch sessions when refetchSessions is called', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const newSession = { ...mockSession, id: 'session-2' };
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([newSession]);

    await act(async () => {
      await result.current.refetchSessions();
    });

    expect(result.current.sessions).toHaveLength(1);
    expect(result.current.sessions[0].id).toBe('session-2');
  });

  it('should not refetch sessions when storeId is not provided', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, undefined),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.refetchSessions();
    });

    expect(generalControllerGetSessions).toHaveBeenCalledTimes(0);
  });

  it('should handle sessions without currentParticipantCount', async () => {
    const sessionWithoutCount = {
      ...mockSession,
      currentParticipantCount: undefined,
    };

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([sessionWithoutCount]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.sessions[0].currentParticipantCount).toBeUndefined();
  });

  it('should handle error in refetchSessions', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    (generalControllerGetSessions as jest.Mock).mockRejectedValue(new Error('Refetch Error'));

    await act(async () => {
      await result.current.refetchSessions();
    });

    expect(result.current.sessions).toHaveLength(1);
  });

  it('should handle empty courses array', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.courses).toHaveLength(0);
    expect(result.current.selectedCourseId).toBe('');
  });

  it('should handle courses without category', async () => {
    const courseWithoutCategory = {
      id: 'course-1',
      name: 'Test Course',
    };

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([courseWithoutCategory]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.categories).toHaveLength(0);
  });

  it('should handle sessions with missing storeName', async () => {
    const sessionWithoutStoreName = {
      ...mockSession,
      storeName: null,
    };

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([sessionWithoutStoreName]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.sessions[0].storeName).toBe('');
  });

  it('should handle sessions with missing courseName', async () => {
    const sessionWithoutCourseName = {
      ...mockSession,
      courseName: null,
    };

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([sessionWithoutCourseName]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.sessions[0].courseName).toBe('');
  });

  it('should fetch sessions with weekDays in initial load', async () => {
    const weekDays = [
      new Date('2024-01-01'),
      new Date('2024-01-02'),
      new Date('2024-01-03'),
      new Date('2024-01-04'),
      new Date('2024-01-05'),
      new Date('2024-01-06'),
      new Date('2024-01-07'),
    ];

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId, undefined, weekDays),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(generalControllerGetSessions).toHaveBeenCalledWith(
      mockOrganizationCode,
      mockStoreCode,
      expect.objectContaining({
        startTimeFrom: expect.any(String),
        startTimeTo: expect.any(String),
        courseId: 'course-1',
      }),
    );
  });

  it('should handle error in initial session fetch', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockRejectedValue(new Error('Initial fetch error'));

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.sessions).toHaveLength(0);
  });

  it('should fetch sessions when weekDays changes', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result, rerender } = renderHook(
      ({ weekDays }) =>
        useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId, undefined, weekDays),
      {
        initialProps: { weekDays: undefined as Date[] | undefined },
      },
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const weekDays = [
      new Date('2024-01-01'),
      new Date('2024-01-02'),
      new Date('2024-01-03'),
      new Date('2024-01-04'),
      new Date('2024-01-05'),
      new Date('2024-01-06'),
      new Date('2024-01-07'),
    ];

    rerender({ weekDays });

    await waitFor(() => {
      expect(generalControllerGetSessions).toHaveBeenCalledWith(
        mockOrganizationCode,
        mockStoreCode,
        expect.objectContaining({
          startTimeFrom: expect.any(String),
          startTimeTo: expect.any(String),
          courseId: 'course-1',
        }),
      );
    });
  });

  it('should handle error in second useEffect session fetch', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock)
      .mockResolvedValueOnce([mockSession])
      .mockRejectedValueOnce(new Error('Session fetch error'));

    const { result, rerender } = renderHook(
      ({ weekDays }) =>
        useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId, undefined, weekDays),
      {
        initialProps: { weekDays: undefined as Date[] | undefined },
      },
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const weekDays = [
      new Date('2024-01-01'),
      new Date('2024-01-02'),
      new Date('2024-01-03'),
      new Date('2024-01-04'),
      new Date('2024-01-05'),
      new Date('2024-01-06'),
      new Date('2024-01-07'),
    ];

    rerender({ weekDays });

    await waitFor(() => {
      expect(result.current.sessions).toHaveLength(1);
    });
  });

  it('should use weekDays in refetchSessions', async () => {
    const weekDays = [
      new Date('2024-01-01'),
      new Date('2024-01-02'),
      new Date('2024-01-03'),
      new Date('2024-01-04'),
      new Date('2024-01-05'),
      new Date('2024-01-06'),
      new Date('2024-01-07'),
    ];

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId, undefined, weekDays),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const newSession = { ...mockSession, id: 'session-2' };
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([newSession]);

    await act(async () => {
      await result.current.refetchSessions();
    });

    expect(generalControllerGetSessions).toHaveBeenCalledWith(
      mockOrganizationCode,
      mockStoreCode,
      expect.objectContaining({
        startTimeFrom: expect.any(String),
        startTimeTo: expect.any(String),
        courseId: 'course-1',
      }),
    );
  });

  it('should not fetch sessions when storeId is missing in initial load', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, undefined),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(generalControllerGetSessions).toHaveBeenCalledTimes(0);
  });

  it('should not fetch sessions when courses are empty', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(generalControllerGetSessions).toHaveBeenCalledTimes(0);
  });

  it('should fetch sessions without weekDays when weekDays is empty array', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId, undefined, []),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const calls = (generalControllerGetSessions as jest.Mock).mock.calls;
    const lastCall = calls[calls.length - 1];
    expect(lastCall[2]).not.toHaveProperty('startTimeFrom');
    expect(lastCall[2]).not.toHaveProperty('startTimeTo');
    expect(lastCall[2]).toHaveProperty('courseId', 'course-1');
  });

  it('should not fetch sessions in second useEffect when selectedCourseId is empty', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(generalControllerGetSessions).toHaveBeenCalledTimes(0);
  });

  it('should not fetch sessions in second useEffect when storeId is missing', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result, rerender } = renderHook(
      ({ storeId }) => useStoreCalendarData(mockOrganizationCode, mockStoreCode, storeId),
      {
        initialProps: { storeId: mockStoreId as string | undefined },
      },
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    rerender({ storeId: undefined });

    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(generalControllerGetSessions).toHaveBeenCalledTimes(1);
  });

  it('should fetch sessions without courseId when selectedCourseId is empty in refetchSessions', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    (generalControllerGetSessions as jest.Mock).mockClear();

    await act(async () => {
      await result.current.refetchSessions();
    });

    expect(generalControllerGetSessions).toHaveBeenCalledTimes(1);
    const call = (generalControllerGetSessions as jest.Mock).mock.calls[0];
    expect(call[2]).not.toHaveProperty('courseId');
  });

  it('should handle refetchSessions with missing storeName', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const sessionWithoutStoreName = {
      ...mockSession,
      id: 'session-2',
      storeName: null,
    };

    (generalControllerGetSessions as jest.Mock).mockResolvedValue([sessionWithoutStoreName]);

    await act(async () => {
      await result.current.refetchSessions();
    });

    expect(result.current.sessions[0].storeName).toBe('');
  });

  it('should handle refetchSessions with missing courseName', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const sessionWithoutCourseName = {
      ...mockSession,
      id: 'session-2',
      courseName: null,
    };

    (generalControllerGetSessions as jest.Mock).mockResolvedValue([sessionWithoutCourseName]);

    await act(async () => {
      await result.current.refetchSessions();
    });

    expect(result.current.sessions[0].courseName).toBe('');
  });

  it('should handle refetchSessions with missing currentParticipantCount', async () => {
    (generalControllerGetCourses as jest.Mock).mockResolvedValue([mockCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const sessionWithoutCount = {
      ...mockSession,
      id: 'session-2',
      currentParticipantCount: undefined,
    };

    (generalControllerGetSessions as jest.Mock).mockResolvedValue([sessionWithoutCount]);

    await act(async () => {
      await result.current.refetchSessions();
    });

    expect(result.current.sessions[0].currentParticipantCount).toBeUndefined();
  });

  it('should map all course fields correctly', async () => {
    const fullCourse = {
      id: 'course-1',
      name: 'Full Course',
      categoryId: 'cat-1',
      categoryName: 'Category 1',
      description: 'Description',
      imageUrl: '/image.jpg',
      videoUrl: '/video.mp4',
      requirements: 'Requirements',
      itemsToBring: 'Items',
      notes: 'Notes',
    };

    (generalControllerGetCourses as jest.Mock).mockResolvedValue([fullCourse]);
    (generalControllerGetSessions as jest.Mock).mockResolvedValue([mockSession]);

    const { result } = renderHook(() =>
      useStoreCalendarData(mockOrganizationCode, mockStoreCode, mockStoreId),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.courses[0]).toEqual(fullCourse);
  });
});
