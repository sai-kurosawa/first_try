'use client';

import { formatDateJapanese, formatTime } from '@/lib/date-format-utils';
import { BookingSession } from '@/hooks/useBookingSession';

interface SessionInfoCardProps {
  session: BookingSession;
  className?: string;
}

/**
 * 予約枠情報表示コンポーネント
 */
export function SessionInfoCard({ session, className = '' }: SessionInfoCardProps) {
  return (
    <div className={`py-3 sm:py-4 ${className}`}>
      <div className="text-sm sm:text-base text-gray-700 font-medium mb-1.5 sm:mb-2">
        {session.storeName}
      </div>
      <div className="font-bold text-base sm:text-lg mb-2 sm:mb-3">{session.courseName}</div>
      <div className="bg-gray-50 rounded-lg p-3 sm:p-4 text-center">
        <div className="text-lg sm:text-xl font-bold text-gray-900 mb-0.5 sm:mb-1">
          {formatDateJapanese(session.startAt)}
        </div>
        <div className="text-xl sm:text-2xl font-bold text-red-600">
          {formatTime(session.startAt)} - {formatTime(session.endAt)}
        </div>
      </div>
    </div>
  );
}
