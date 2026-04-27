/**
 * 画像URLを正しく解決するヘルパー関数
 */
export function resolveImageUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;

  // 既に絶対URLの場合はそのまま返す
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // 相対パスの場合、APIのベースURLと結合
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  if (url.startsWith('/')) {
    return `${API_BASE_URL}${url}`;
  }

  // その他の場合はそのまま返す
  return url;
}
