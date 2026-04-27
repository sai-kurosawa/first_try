import { format, addDays, startOfDay, isSameDay } from 'date-fns';
import { parseUTCToJSTDate } from '@/lib/timezone-utils';

/**
 * 曜日の日本語マッピング（完全形のキー: monday, tuesday, ...）
 */
export const DAYS_MAP: Record<string, string> = {
  monday: '月',
  tuesday: '火',
  wednesday: '水',
  thursday: '木',
  friday: '金',
  saturday: '土',
  sunday: '日',
};

/** 曜日の表示順（月〜日） */
export const DAYS_ORDER = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;

/**
 * 曜日の日本語（短縮形のキー: mon, tue, ...）
 * recurrence パターンや toLocaleString(weekday:'short') の "Mon" を toLowerCase したものに使用
 */
export const WEEKDAY_JP_SHORT: Record<string, string> = {
  mon: '月',
  tue: '火',
  wed: '水',
  thu: '木',
  fri: '金',
  sat: '土',
  sun: '日',
  holiday: '祝',
};

/**
 * date.getDay() の 0–6 に対応する日本語。0=日, 1=月, ..., 6=土
 */
export const WEEKDAY_JP_BY_GETDAY: readonly string[] = ['日', '月', '火', '水', '木', '金', '土'];

/**
 * フォーム用の曜日選択肢 { value, label }。順序: 月, 火, 水, 木, 金, 土, 日
 */
export const WEEKDAY_OPTIONS: readonly { value: string; label: string }[] = (
  ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
).map((value) => ({ value, label: WEEKDAY_JP_SHORT[value] }));

/**
 * 日付が祝日かどうかを判定（祝日データのセットを使用）
 * @deprecated この関数は非推奨です。代わりに `useHolidays` フックと `isHoliday` 関数を使用してください。
 */
export function isJapaneseHoliday(date: Date, holidayDates?: Set<string>): boolean {
  if (!holidayDates) return false;
  const dateStr = format(date, 'yyyy-MM-dd');
  return holidayDates.has(dateStr);
}

/**
 * 曜日のキーを取得する関数
 */
export function getDayKey(date: Date): string {
  const dayIndex = date.getDay();
  const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return dayKeys[dayIndex];
}

/**
 * 週間の日付配列を生成
 */
export function generateWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

/**
 * 今日の週かどうかを判定
 */
export function isCurrentWeek(weekStart: Date): boolean {
  const today = startOfDay(new Date());
  const start = startOfDay(weekStart);
  return isSameDay(start, today);
}

/**
 * 5分刻みのタイムスロットを生成する関数
 */
export function generateTimeSlots(
  startHour: number,
  startMinute: number,
  endHour: number,
  endMinute: number,
): string[] {
  const slots: string[] = [];
  let currentHour = startHour;
  let currentMinute = startMinute;

  while (currentHour < endHour || (currentHour === endHour && currentMinute <= endMinute)) {
    const timeString = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
    slots.push(timeString);

    currentMinute += 5;
    if (currentMinute >= 60) {
      currentMinute = 0;
      currentHour += 1;
    }
  }

  return slots;
}

/**
 * store.startTimeとstore.endTimeから、すべての時間スロットを取得
 */
export function getAllTimeSlots(
  startTime: string | null | undefined,
  endTime: string | null | undefined,
): string[] {
  if (startTime && endTime) {
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    return generateTimeSlots(startHour, startMinute, endHour, endMinute);
  }
  // フォールバック: デフォルトの営業時間（9:00-23:00）
  return generateTimeSlots(9, 0, 23, 0);
}

/**
 * 指定された間隔の表示用タイムスロットを取得
 * @param allTimeSlots 全タイムスロット（5分刻み）
 * @param slotMinutes 表示間隔（15, 30, 60 分）
 */
export function getDisplayTimeSlots(allTimeSlots: string[], slotMinutes: number = 15): string[] {
  const validSlots = new Set<string>();
  allTimeSlots.forEach((slot) => {
    const [, minute] = slot.split(':').map(Number);
    if (minute % slotMinutes === 0) {
      validSlots.add(slot);
    }
  });
  return Array.from(validSlots).sort();
}

// カレンダー表示用の定数
export const SLOT_HEIGHT = 18; // 15分間隔のセルの高さ（デフォルト）
export const MINUTE_HEIGHT = SLOT_HEIGHT / 15; // 1分あたりの高さ（デフォルト）

/**
 * 表示間隔に応じた1分あたりの高さを取得
 * 表示間隔が大きいほど、1時間あたりの高さを低くする
 * - 15分単位: 1時間=72px (1分=1.2px)
 * - 30分単位: 1時間=48px (1分=0.8px)
 * - 60分単位: 1時間=36px (1分=0.6px)
 * @param slotMinutes 表示間隔（15, 30, 60 分）
 */
export function getMinuteHeight(slotMinutes: number): number {
  switch (slotMinutes) {
    case 30:
      return 0.8;
    case 60:
      return 0.6;
    default:
      return MINUTE_HEIGHT; // 1.2
  }
}

/**
 * 表示間隔に応じたスロットの高さを取得
 * @param slotMinutes 表示間隔（15, 30, 60 分）
 */
export function getSlotHeight(slotMinutes: number): number {
  return slotMinutes * getMinuteHeight(slotMinutes);
}

/**
 * 予約枠の表示位置（top）を計算
 * @param startTimeStr 開始時刻
 * @param firstSlotTime 最初のスロット時刻
 * @param displayTimeSlots 表示用タイムスロット
 * @param slotMinutes 表示間隔（15, 30, 60 分）
 */
export function calculateSessionTop(
  startTimeStr: string | Date,
  firstSlotTime: string,
  displayTimeSlots: string[],
  slotMinutes: number = 15,
): number {
  const sessionStart = parseUTCToJSTDate(startTimeStr);
  if (!sessionStart) return 0;
  // JSTで時刻を取得
  const sessionTimeStr = sessionStart.toLocaleTimeString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const [sessionHour, sessionMinute] = sessionTimeStr.split(':').map(Number);

  const minuteHeight = getMinuteHeight(slotMinutes);
  const slotHeight = getSlotHeight(slotMinutes);

  // 最も近いスロット間隔のスロットを見つける（切り捨て）
  const roundedMinute = Math.floor(sessionMinute / slotMinutes) * slotMinutes;
  const roundedTimeStr = `${String(sessionHour).padStart(2, '0')}:${String(roundedMinute).padStart(2, '0')}`;

  // スロットのインデックスを取得
  const slotIndex = displayTimeSlots.findIndex((slot) => slot === roundedTimeStr);

  if (slotIndex === -1) {
    // スロットが見つからない場合、最初のスロットからの分差で計算
    const [firstHour, firstMin] = firstSlotTime.split(':').map(Number);
    const sessionStartMinutes = sessionHour * 60 + sessionMinute;
    const firstSlotMinutes = firstHour * 60 + firstMin;
    const diffMinutes = Math.max(0, sessionStartMinutes - firstSlotMinutes);
    return diffMinutes * minuteHeight;
  }

  // スロットの位置からの分差を計算
  const minutesFromSlot = sessionMinute - roundedMinute;

  // ピクセル位置に変換（スロットのインデックス × 高さ + 分差）
  return slotIndex * slotHeight + minutesFromSlot * minuteHeight;
}

/**
 * 予約枠の高さ（height）を計算
 * @param startTimeStr 開始時刻
 * @param endTimeStr 終了時刻
 * @param slotMinutes 表示間隔（15, 30, 60 分）
 */
export function calculateSessionHeight(
  startTimeStr: string | Date,
  endTimeStr: string | Date,
  slotMinutes: number = 15,
): number {
  const start = parseUTCToJSTDate(startTimeStr);
  const end = parseUTCToJSTDate(endTimeStr);
  if (!start || !end) return 0;

  // ミリ秒単位の差分を分単位に変換
  const durationMinutes = Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60));

  // 分単位の高さをピクセルに変換
  const minuteHeight = getMinuteHeight(slotMinutes);
  return durationMinutes * minuteHeight;
}
