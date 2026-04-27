/**
 * タイムゾーン処理のユーティリティ関数
 *
 * サーバーから送られてくるISO文字列（UTC）をユーザーのローカルタイムゾーンに適切に変換します。
 * サーバーがJST 10:00をUTC 10:00として誤って送っている場合、9時間を引いて正しくJSTとして扱います。
 */

import { parseISO } from 'date-fns';

/**
 * UTCのISO文字列をJSTのDateオブジェクトに変換します。
 * 日付比較や時刻計算に使用します。
 *
 * @param isoString - UTCのISO文字列（例: "2024-01-01T01:00:00.000Z"）
 * @returns JSTのDateオブジェクト（内部はUTCで保持されるが、JSTとして扱う）
 */
export function parseUTCToJSTDate(isoString: string | Date | null | undefined): Date | null {
  if (!isoString) return null;
  try {
    const date = typeof isoString === 'string' ? parseISO(isoString) : isoString;
    if (isNaN(date.getTime())) return null;
    // Dateオブジェクトは内部的にUTCで保持されるが、toLocaleStringなどでJSTとして扱える
    return date;
  } catch {
    return null;
  }
}

/**
 * UTCのISO文字列を日本時間（JST）でフォーマットします。
 *
 * @param isoString - UTCのISO文字列（例: "2024-01-01T01:00:00.000Z"）
 * @returns 日本時間でフォーマットされた文字列（例: "2024/01/01 10:00"）
 */
export function formatUTCDateTimeToJST(isoString: string | Date | null | undefined): string {
  if (!isoString) return '-';
  try {
    // UTCのISO文字列をパース
    const date = typeof isoString === 'string' ? parseISO(isoString) : isoString;
    if (isNaN(date.getTime())) return '-';

    // 日本時間（JST）で表示
    return date.toLocaleString('ja-JP', {
      timeZone: 'Asia/Tokyo',
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}
export function formatUTCDateToJST(isoString: string | Date | null | undefined): string {
  if (!isoString) return '-';
  try {
    const date = typeof isoString === 'string' ? parseISO(isoString) : isoString;
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('ja-JP', {
      timeZone: 'Asia/Tokyo',
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return '-';
  }
}
/**
 * UTCのISO文字列をdatetime-local形式（YYYY-MM-DDTHH:mm）に変換します。
 * UTCの時刻を日本時間（JST）に変換して表示します。
 *
 * @param utcISO - UTCのISO文字列（例: "2024-01-01T01:00:00.000Z"）
 * @returns datetime-local形式の文字列（例: "2024-01-01T10:00"）
 */
export function utcToDateTimeLocal(utcISO: string | Date | null | undefined): string {
  if (!utcISO) return '';
  try {
    const date = typeof utcISO === 'string' ? parseISO(utcISO) : utcISO;
    if (isNaN(date.getTime())) return '';

    // UTCの時刻を日本時間（JST）に変換
    // UTCから9時間を足す
    const jstDate = new Date(date.getTime() + 9 * 60 * 60 * 1000);

    // datetime-local形式（YYYY-MM-DDTHH:mm）に変換
    const year = jstDate.getUTCFullYear();
    const month = String(jstDate.getUTCMonth() + 1).padStart(2, '0');
    const day = String(jstDate.getUTCDate()).padStart(2, '0');
    const hours = String(jstDate.getUTCHours()).padStart(2, '0');
    const minutes = String(jstDate.getUTCMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch {
    return '';
  }
}

/**
 * datetime-local形式（YYYY-MM-DDTHH:mm）の文字列をUTCのISO文字列に変換します。
 * 入力は日本時間（JST）として解釈され、UTCに変換されます。
 *
 * @param datetimeLocal - datetime-local形式の文字列（例: "2024-01-01T10:00"）
 * @returns UTCのISO文字列（例: "2024-01-01T01:00:00.000Z"）
 */
export function datetimeLocalToUTC(datetimeLocal: string): string {
  if (!datetimeLocal) return '';
  try {
    // datetime-local形式（YYYY-MM-DDTHH:mm）をパース
    // 日本時間（JST）として解釈し、UTCに変換する
    const [datePart, timePart] = datetimeLocal.split('T');
    if (!datePart || !timePart) return '';

    const [year, month, day] = datePart.split('-').map(Number);
    const [hours, minutes] = timePart.split(':').map(Number);

    // 日本時間（JST = UTC+9）としてDateオブジェクトを作成
    // UTC時間として作成し、9時間を引いてJSTを表現
    const jstDate = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0, 0));
    // JSTからUTCに変換（9時間を引く）
    const utcDate = new Date(jstDate.getTime() - 9 * 60 * 60 * 1000);

    return utcDate.toISOString();
  } catch {
    return '';
  }
}

/**
 * UTCのISO文字列から日付（YYYY-MM-DD）と時間（HH:mm）を抽出します。
 * JSTとして解釈して返します。
 *
 * @param utcISO - UTCのISO文字列（例: "2024-01-01T01:00:00.000Z"）
 * @returns 日付と時間のオブジェクト（例: { date: "2024-01-01", time: "10:00" }）
 */
export function splitUTCDateTime(utcISO: string | Date | null | undefined): {
  date: string;
  time: string;
} | null {
  if (!utcISO) return null;
  try {
    const date = typeof utcISO === 'string' ? parseISO(utcISO) : utcISO;
    if (isNaN(date.getTime())) return null;

    // UTCの時刻を日本時間（JST）に変換
    const jstDate = new Date(date.getTime() + 9 * 60 * 60 * 1000);

    // 日付部分（YYYY-MM-DD）
    const year = jstDate.getUTCFullYear();
    const month = String(jstDate.getUTCMonth() + 1).padStart(2, '0');
    const day = String(jstDate.getUTCDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    // 時間部分（HH:mm）
    const hours = String(jstDate.getUTCHours()).padStart(2, '0');
    const minutes = String(jstDate.getUTCMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;

    return { date: dateStr, time: timeStr };
  } catch {
    return null;
  }
}

/**
 * UTCのISO文字列から日付（Dateオブジェクト）と時間（HH:mm）を抽出します。
 * JSTとして解釈して返します。
 *
 * @param utcISO - UTCのISO文字列（例: "2024-01-01T01:00:00.000Z"）
 * @returns 日付と時間のオブジェクト（例: { date: Date, time: "10:00" }）
 */
export function splitUTCDateTimeToDate(utcISO: string | Date | null | undefined): {
  date: Date | null;
  time: string;
} | null {
  if (!utcISO) return null;
  try {
    const date = typeof utcISO === 'string' ? parseISO(utcISO) : utcISO;
    if (isNaN(date.getTime())) return null;

    // UTCの時刻を日本時間（JST）に変換
    const jstDate = new Date(date.getTime() + 9 * 60 * 60 * 1000);

    // 日付部分（YYYY-MM-DD形式の文字列からDateオブジェクトを作成）
    // DatePickerはローカルタイムゾーンで解釈するため、JSTの日付文字列から作成
    const year = jstDate.getUTCFullYear();
    const month = String(jstDate.getUTCMonth() + 1).padStart(2, '0');
    const day = String(jstDate.getUTCDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    // ローカルタイムゾーン（JST）として解釈される
    const dateForPicker = new Date(dateStr + 'T00:00:00');

    // 時間部分（HH:mm）
    const hours = String(jstDate.getUTCHours()).padStart(2, '0');
    const minutes = String(jstDate.getUTCMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;

    return { date: dateForPicker, time: timeStr };
  } catch {
    return null;
  }
}

/**
 * 日付（YYYY-MM-DD）と時間（HH:mm）を結合してUTCのISO文字列に変換します。
 * 入力は日本時間（JST）として解釈され、UTCに変換されます。
 *
 * @param date - 日付文字列（例: "2024-01-01"）またはDateオブジェクト
 * @param time - 時間文字列（例: "10:00"）
 * @returns UTCのISO文字列（例: "2024-01-01T01:00:00.000Z"）
 */
export function combineDateTimeToUTC(date: string | Date | null, time: string): string {
  if (!date || !time) return '';
  try {
    let year: number, month: number, day: number;

    if (date instanceof Date) {
      // Dateオブジェクトの場合、ローカルタイムゾーン（JST）として解釈
      // Dateオブジェクトは既にローカルタイムゾーンで保持されているため、
      // 年月日を取得する際はgetFullYear(), getMonth(), getDate()を使用
      year = date.getFullYear();
      month = date.getMonth(); // 0ベース
      day = date.getDate();
    } else {
      // 文字列の場合
      const dateParts = date.split('-').map(Number);
      year = dateParts[0];
      month = dateParts[1] - 1; // 月は0ベース
      day = dateParts[2];
    }

    const [hours, minutes] = time.split(':').map(Number);

    if (isNaN(year) || isNaN(month) || isNaN(day) || isNaN(hours) || isNaN(minutes)) {
      return '';
    }

    // 日本時間（JST = UTC+9）としてDateオブジェクトを作成
    // Date.UTCを使ってUTCタイムスタンプを作成し、9時間を引いてJSTを表現
    const jstDate = new Date(Date.UTC(year, month, day, hours, minutes, 0, 0));
    // JSTからUTCに変換（9時間を引く）
    const utcDate = new Date(jstDate.getTime() - 9 * 60 * 60 * 1000);

    return utcDate.toISOString();
  } catch {
    return '';
  }
}
