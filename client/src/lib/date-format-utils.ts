import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { parseISO } from 'date-fns';
import { parseUTCToJSTDate } from './timezone-utils';
import { WEEKDAY_JP_SHORT } from './calendar-utils';

/**
 * 日付を日本語形式でフォーマット（例: 2024年1月1日(月)）
 * UTCのISO文字列を受け取り、JSTで表示します。
 */
export function formatDateJapanese(date: Date | string): string {
  const dateObj = parseUTCToJSTDate(date);
  if (!dateObj) return '-';
  // JSTの日付としてフォーマット
  const year = dateObj.toLocaleString('en-US', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
  });
  const month = dateObj.toLocaleString('en-US', {
    timeZone: 'Asia/Tokyo',
    month: 'numeric',
  });
  const day = dateObj.toLocaleString('en-US', {
    timeZone: 'Asia/Tokyo',
    day: 'numeric',
  });
  const weekday = dateObj.toLocaleString('en-US', {
    timeZone: 'Asia/Tokyo',
    weekday: 'short',
  });
  const weekdayJp = WEEKDAY_JP_SHORT[weekday?.toLowerCase() || ''] || weekday;
  return `${year}年${month}月${day}日(${weekdayJp})`;
}

/**
 * 時刻をHH:mm形式でフォーマット
 * UTCのISO文字列を受け取り、JSTで表示します。
 */
export function formatTime(date: Date | string): string {
  const dateObj = parseUTCToJSTDate(date);
  if (!dateObj) return '-';
  // JSTでフォーマット
  const timeStr = dateObj.toLocaleTimeString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return timeStr;
}

/**
 * 日時範囲をフォーマット（例: 2024年1月1日(月) 10:00 - 11:00）
 */
export function formatDateTimeRange(startAt: Date | string, endAt: Date | string): string {
  return `${formatDateJapanese(startAt)} ${formatTime(startAt)} - ${formatTime(endAt)}`;
}
