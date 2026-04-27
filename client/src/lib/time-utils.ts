/**
 * "9:30" や "9:5" などを "09:30" "09:05" のような HH:mm 形式に正規化する。
 * 入力に使える形式: H:MM, HH:mm, または "9:" のときは "09:00" とする。
 *
 * @param value - 時刻文字列
 * @returns 正規化された HH:mm または null（無効な場合）
 */
export function normalizeTimeToHHmm(value: string): string | null {
  if (!value || typeof value !== 'string') return null;

  // "24:00", "24:0", "24:" → "24:00"（終業・終了時刻など）
  if (/^24:0*$/.test(value)) return '24:00';

  // "9:30", "9:5", "09:30" など（正規表現で 0-23 時・0-59 分は保証されている）
  const withMinute = value.match(/^(0[0-9]|1[0-9]|2[0-3]|[0-9]):([0-5]?[0-9])$/);
  if (withMinute) {
    const hour = parseInt(withMinute[1], 10);
    const minute = parseInt(withMinute[2], 10); // マッチ時は必ず1桁以上ある
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  }

  // "9:" のみのとき → "09:00"（正規表現で 0-23 時は保証されている）
  const onlyHour = value.match(/^(0[0-9]|1[0-9]|2[0-3]|[0-9]):$/);
  if (onlyHour) {
    const hour = parseInt(onlyHour[1], 10);
    return `${hour.toString().padStart(2, '0')}:00`;
  }

  return null;
}
