import { AxiosError } from 'axios';

/**
 * エラーメッセージを日本語に変換する
 * @param message エラーメッセージ
 * @returns 日本語のエラーメッセージ
 */
function translateErrorMessage(message: string): string {
  const messageLower = message.toLowerCase();

  // 認証エラーのメッセージを日本語に変換
  if (
    messageLower.includes('invalid credentials') ||
    messageLower.includes('unauthorized') ||
    messageLower.includes('認証に失敗') ||
    messageLower.includes('ログインに失敗')
  ) {
    return 'メールアドレスまたはパスワードが正しくありません';
  }

  if (messageLower.includes('organization not found')) {
    return '組織が見つかりません';
  }

  if (messageLower.includes('organization is inactive')) {
    return '組織が無効です';
  }

  if (messageLower.includes('employee not found')) {
    return 'ユーザーが見つかりません';
  }

  // その他のメッセージはそのまま返す（既に日本語の可能性があるため）
  return message;
}

/**
 * APIエラーからメッセージを抽出する
 * @param error エラーオブジェクト（AxiosError、Error、またはunknown）
 * @param defaultMessage デフォルトメッセージ（エラーメッセージが取得できない場合）
 * @returns エラーメッセージ（日本語）
 */
export function extractErrorMessage(
  error: unknown,
  defaultMessage: string = 'エラーが発生しました',
): string {
  let errorMessage: string | undefined;

  // AxiosErrorの場合
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error as AxiosError<{ message?: string }>;
    if (axiosError.response?.data?.message) {
      errorMessage = axiosError.response.data.message;
    } else if (axiosError.response?.status === 401) {
      // 401エラーの場合、認証エラーとして扱う
      errorMessage = 'Invalid credentials';
    } else if (axiosError.message) {
      errorMessage = axiosError.message;
    }
  }

  // Errorオブジェクトの場合
  if (!errorMessage && error instanceof Error) {
    errorMessage = error.message;
  }

  // その他のエラーオブジェクトの場合
  if (!errorMessage && error && typeof error === 'object' && 'message' in error) {
    const errorObj = error as { message?: string };
    if (errorObj.message) {
      errorMessage = errorObj.message;
    }
  }

  // メッセージが見つからない場合はデフォルトメッセージを使用
  const finalMessage = errorMessage || defaultMessage;

  // メッセージを日本語に変換して返す
  return translateErrorMessage(finalMessage);
}

/**
 * APIエラーからメッセージを抽出してErrorオブジェクトを作成する
 * @param error エラーオブジェクト
 * @param defaultMessage デフォルトメッセージ
 * @returns Errorオブジェクト
 */
export function createErrorFromApiError(
  error: unknown,
  defaultMessage: string = 'エラーが発生しました',
): Error {
  const message = extractErrorMessage(error, defaultMessage);
  return new Error(message);
}
