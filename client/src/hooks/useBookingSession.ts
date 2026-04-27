import { useState, useEffect } from 'react';
import {
  generalControllerGetCourses,
  generalControllerGetSession,
} from '@/api/generated/general/general';
import { PublicSessionResponseDto } from '@/api/model';
import { ReservationFormField } from '@/lib/booking-form-schema';

/**
 * 予約ページで使用する予約枠情報の型
 */
export type BookingSession = PublicSessionResponseDto & {
  courseName: string;
  storeName: string;
  courseId: string;
  storeId: string;
};

/**
 * 予約ページで使用するコース情報の型
 */
export interface BookingCourse {
  bookingPageDescription?: string;
  reservationFormFields?: ReservationFormField[];
  showName?: boolean;
  showNameKana?: boolean;
  showGender?: boolean;
  showBirthDate?: boolean;
  showAge?: boolean;
  showPhone?: boolean;
  showNotes?: boolean;
  showReferralSource?: boolean;
  showPurpose?: boolean;
  showParticipantCount?: boolean;
}

interface UseBookingSessionResult {
  session: BookingSession | null;
  course: BookingCourse | null;
  loading: boolean;
  error: string | null;
}

/**
 * 予約ページ用の予約枠・コース情報取得フック
 */
export function useBookingSession(
  organizationCode: string,
  storeCode: string,
  sessionId: string,
): UseBookingSessionResult {
  const [session, setSession] = useState<BookingSession | null>(null);
  const [course, setCourse] = useState<BookingCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [sessionData, coursesData] = await Promise.all([
          generalControllerGetSession(organizationCode, storeCode, sessionId),
          generalControllerGetCourses(organizationCode, storeCode),
        ]);

        const targetSession: BookingSession = {
          ...sessionData,
          courseName:
            ((sessionData as unknown as Record<string, unknown>).courseName as string) ?? '',
          storeName:
            ((sessionData as unknown as Record<string, unknown>).storeName as string) ?? '',
          courseId: ((sessionData as unknown as Record<string, unknown>).courseId as string) ?? '',
          storeId: ((sessionData as unknown as Record<string, unknown>).storeId as string) ?? '',
        };

        setSession(targetSession);

        // course情報を取得
        const targetCourse = coursesData.find((c) => c.id === targetSession.courseId);
        if (targetCourse) {
          // reservationFormFieldsをReservationFormFieldの形式に変換
          const formFields: ReservationFormField[] = targetCourse.reservationFormFields
            ? targetCourse.reservationFormFields.map((field: Record<string, unknown>) => ({
                label: (field.label as string) || '',
                type: (field.type as string) || 'text',
                required: (field.required as boolean) || false,
                options: (field.options as string) || '',
              }))
            : [];
          setCourse({
            bookingPageDescription: (targetCourse as { bookingPageDescription?: string })
              .bookingPageDescription,
            reservationFormFields: formFields.length > 0 ? formFields : undefined,
            showName: targetCourse.showName,
            showNameKana: targetCourse.showNameKana,
            showGender: targetCourse.showGender,
            showBirthDate: targetCourse.showBirthDate,
            showAge: targetCourse.showAge,
            showPhone: targetCourse.showPhone,
            showNotes: targetCourse.showNotes,
            showReferralSource: targetCourse.showReferralSource,
            showPurpose: targetCourse.showPurpose,
            showParticipantCount: (targetCourse as { showParticipantCount?: boolean })
              .showParticipantCount,
          });
        } else {
          setCourse(null);
        }
      } catch (err) {
        const error = err as { response?: { status?: number }; message?: string };
        if (error.response?.status === 404) {
          setError('予約枠が見つかりませんでした');
        } else {
          setError('データの取得に失敗しました');
        }
        console.error('Error fetching booking session:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [organizationCode, storeCode, sessionId]);

  return { session, course, loading, error };
}
