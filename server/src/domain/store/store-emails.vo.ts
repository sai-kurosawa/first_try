const MAX_EMAILS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class StoreEmails {
  private readonly _values: readonly string[];

  private constructor(values: readonly string[]) {
    this._values = values;
  }

  /**
   * メールアドレス配列からStoreEmailsを生成
   * - 各メールアドレスのバリデーション
   * - 小文字に正規化
   * - 重複削除
   * - 最大10件制限
   */
  static create(emails: string[]): StoreEmails {
    if (!Array.isArray(emails)) {
      throw new Error('Emails must be an array');
    }

    if (emails.length > MAX_EMAILS) {
      throw new Error(`Maximum ${MAX_EMAILS} email addresses allowed`);
    }

    const normalizedEmails: string[] = [];
    const seen = new Set<string>();

    for (const email of emails) {
      if (typeof email !== 'string') {
        throw new Error('Each email must be a string');
      }

      const trimmed = email.trim();
      if (trimmed === '') {
        continue;
      }

      const normalized = trimmed.toLowerCase();

      if (!EMAIL_REGEX.test(normalized)) {
        throw new Error(`Invalid email format: ${email}`);
      }

      if (!seen.has(normalized)) {
        seen.add(normalized);
        normalizedEmails.push(normalized);
      }
    }

    return new StoreEmails(Object.freeze(normalizedEmails));
  }

  /**
   * カンマ区切り文字列からStoreEmailsを生成（DB復元用）
   */
  static fromCommaSeparated(value: string | null | undefined): StoreEmails | null {
    if (value === null || value === undefined || value.trim() === '') {
      return null;
    }

    const emails = value
      .split(',')
      .map((e) => e.trim())
      .filter((e) => e.length > 0);

    if (emails.length === 0) {
      return null;
    }

    return new StoreEmails(Object.freeze(emails));
  }

  /**
   * DB保存用のカンマ区切り文字列に変換
   */
  toCommaSeparated(): string {
    return this._values.join(',');
  }

  /**
   * メールアドレス配列を取得
   */
  get values(): readonly string[] {
    return this._values;
  }

  /**
   * メールアドレスの件数を取得
   */
  get length(): number {
    return this._values.length;
  }

  /**
   * 空かどうかを判定
   */
  isEmpty(): boolean {
    return this._values.length === 0;
  }

  /**
   * 等価比較
   */
  equals(other: StoreEmails): boolean {
    if (this._values.length !== other._values.length) {
      return false;
    }
    return this._values.every((email, index) => email === other._values[index]);
  }
}
