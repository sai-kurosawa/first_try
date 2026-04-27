import { useEffect, useRef } from 'react';
import { PublicStore } from '@/lib/public-store-types';
import { PublicReservationResponseDto, PublicCourseResponseDto } from '@/api/model';

interface UseConversionTrackingParams {
  store: PublicStore | null;
  reservation: PublicReservationResponseDto | null;
  course: PublicCourseResponseDto | null;
  isReady: boolean;
}

export function useConversionTracking({
  store,
  reservation,
  course,
  isReady,
}: UseConversionTrackingParams): void {
  const hasFired = useRef(false);

  useEffect(() => {
    if (hasFired.current) return;
    if (!isReady) return;
    if (!store || !reservation) return;

    hasFired.current = true;

    const basePrice = course?.basePrice ?? 0;
    const value = basePrice * reservation.participantCount;
    const courseId = course?.id ?? reservation.courseId;
    const courseName = course?.name ?? reservation.courseName;

    // GA4
    if (store.ga4MeasurementId && typeof window.gtag === 'function') {
      window.gtag('event', 'purchase', {
        transaction_id: reservation.id,
        value,
        currency: 'JPY',
        items: [
          {
            item_id: courseId,
            item_name: courseName,
            price: basePrice,
            quantity: reservation.participantCount,
          },
        ],
      });
    }

    // GTM
    if (store.gtmContainerId && Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: 'booking_complete',
        ecommerce: {
          transaction_id: reservation.id,
          value,
          currency: 'JPY',
          items: [
            {
              item_id: courseId,
              item_name: courseName,
              price: basePrice,
              quantity: reservation.participantCount,
            },
          ],
        },
        booking: {
          reservationId: reservation.id,
          courseName,
          courseId,
          storeName: reservation.storeName,
          participantCount: reservation.participantCount,
          sessionStartAt: reservation.sessionStartAt,
          sessionEndAt: reservation.sessionEndAt,
        },
      });
    }

    // Meta Pixel
    if (store.metaPixelId && typeof window.fbq === 'function') {
      window.fbq('track', 'Schedule', {
        content_name: courseName,
        content_ids: [courseId],
        content_type: 'product',
        value,
        currency: 'JPY',
        num_items: reservation.participantCount,
      });
    }
  }, [store, reservation, course, isReady]);
}
