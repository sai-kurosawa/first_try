import { useMemo } from 'react';
import { useGeneralControllerGetHolidays } from '@/api/generated/general/general';
import { format } from 'date-fns';

/**
 * 祝日データを取得するカスタムフック
 * @param organizationCode 組織コード（オプション）
 * @param storeCode 店舗コード（オプション）
 * @returns 祝日の日付文字列（yyyy-MM-dd形式）のセット
 */
export function useHolidays(organizationCode?: string, storeCode?: string): Set<string> {
  const { data: holidays } = useGeneralControllerGetHolidays(
    organizationCode || '',
    storeCode || '',
    {
      query: {
        enabled: !!organizationCode && !!storeCode,
      },
    },
  );

  return useMemo(() => {
    if (!holidays) return new Set<string>();
    return new Set(
      holidays.map((holiday) => {
        // holiday.dateはDateオブジェクトまたはISO文字列の可能性がある
        const date = typeof holiday.date === 'string' ? new Date(holiday.date) : holiday.date;
        return format(date, 'yyyy-MM-dd');
      }),
    );
  }, [holidays]);
}

/**
 * 日付が祝日かどうかを判定する関数
 * @param date 判定する日付
 * @param holidayDates 祝日の日付文字列（yyyy-MM-dd形式）のセット
 * @returns 祝日かどうか
 */
export function isHoliday(date: Date, holidayDates: Set<string>): boolean {
  const dateStr = format(date, 'yyyy-MM-dd');
  return holidayDates.has(dateStr);
}
