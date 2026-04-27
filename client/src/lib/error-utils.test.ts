import { AxiosError } from 'axios';
import { extractErrorMessage, createErrorFromApiError } from './error-utils';

describe('error-utils', () => {
  describe('extractErrorMessage', () => {
    it('should extract message from AxiosError with response.data.message', () => {
      const error: AxiosError<{ message: string }> = {
        response: {
          data: {
            message: 'Custom error message',
          },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any,
        },
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Request failed',
        toJSON: () => ({}),
      };

      const result = extractErrorMessage(error);
      expect(result).toBe('Custom error message');
    });

    it('should return Japanese message for Invalid credentials in response.data.message', () => {
      const error: AxiosError<{ message: string }> = {
        response: {
          data: {
            message: 'Invalid credentials',
          },
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: {} as any,
        },
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Request failed',
        toJSON: () => ({}),
      };

      const result = extractErrorMessage(error);
      expect(result).toBe('メールアドレスまたはパスワードが正しくありません');
    });

    it('should return Japanese message for 401 status code', () => {
      const error: AxiosError = {
        response: {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          data: {},
          config: {} as any,
        },
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Request failed',
        toJSON: () => ({}),
      };

      const result = extractErrorMessage(error);
      expect(result).toBe('メールアドレスまたはパスワードが正しくありません');
    });

    it('should extract message from AxiosError.message when response.data.message is not available', () => {
      const error: AxiosError = {
        response: {
          status: 500,
          statusText: 'Internal Server Error',
          headers: {},
          data: {},
          config: {} as any,
        },
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Network Error',
        toJSON: () => ({}),
      };

      const result = extractErrorMessage(error);
      expect(result).toBe('Network Error');
    });

    it('should extract message from Error object', () => {
      const error = new Error('Standard error message');
      const result = extractErrorMessage(error);
      expect(result).toBe('Standard error message');
    });

    it('should return Japanese message for Unauthorized in Error message', () => {
      const error = new Error('Unauthorized access');
      const result = extractErrorMessage(error);
      expect(result).toBe('メールアドレスまたはパスワードが正しくありません');
    });

    it('should extract message from error object with message property', () => {
      const error = { message: 'Custom error' };
      const result = extractErrorMessage(error);
      expect(result).toBe('Custom error');
    });

    it('should return default message when error message is not found', () => {
      const error = {};
      const result = extractErrorMessage(error, 'Default error message');
      expect(result).toBe('Default error message');
    });

    it('should return default message when error is null', () => {
      const result = extractErrorMessage(null, 'Default error message');
      expect(result).toBe('Default error message');
    });

    it('should return default message when error is undefined', () => {
      const result = extractErrorMessage(undefined, 'Default error message');
      expect(result).toBe('Default error message');
    });

    it('should use default defaultMessage when not provided', () => {
      const error = {};
      const result = extractErrorMessage(error);
      expect(result).toBe('エラーが発生しました');
    });

    it('should translate "認証に失敗" to Japanese message', () => {
      const error = new Error('認証に失敗しました');
      const result = extractErrorMessage(error);
      expect(result).toBe('メールアドレスまたはパスワードが正しくありません');
    });

    it('should translate "ログインに失敗" to Japanese message', () => {
      const error = new Error('ログインに失敗しました');
      const result = extractErrorMessage(error);
      expect(result).toBe('メールアドレスまたはパスワードが正しくありません');
    });

    it('should translate "Organization not found" to Japanese message', () => {
      const error = new Error('Organization not found');
      const result = extractErrorMessage(error);
      expect(result).toBe('組織が見つかりません');
    });

    it('should translate "organization not found" (lowercase) to Japanese message', () => {
      const error = new Error('organization not found');
      const result = extractErrorMessage(error);
      expect(result).toBe('組織が見つかりません');
    });

    it('should translate "Organization is inactive" to Japanese message', () => {
      const error = new Error('Organization is inactive');
      const result = extractErrorMessage(error);
      expect(result).toBe('組織が無効です');
    });

    it('should translate "organization is inactive" (lowercase) to Japanese message', () => {
      const error = new Error('organization is inactive');
      const result = extractErrorMessage(error);
      expect(result).toBe('組織が無効です');
    });

    it('should translate "Employee not found" to Japanese message', () => {
      const error = new Error('Employee not found');
      const result = extractErrorMessage(error);
      expect(result).toBe('ユーザーが見つかりません');
    });

    it('should translate "employee not found" (lowercase) to Japanese message', () => {
      const error = new Error('employee not found');
      const result = extractErrorMessage(error);
      expect(result).toBe('ユーザーが見つかりません');
    });

    it('should return message as-is for unknown error messages', () => {
      const error = new Error('Some other error message');
      const result = extractErrorMessage(error);
      expect(result).toBe('Some other error message');
    });

    it('should return Japanese message as-is', () => {
      const error = new Error('既存の日本語エラーメッセージ');
      const result = extractErrorMessage(error);
      expect(result).toBe('既存の日本語エラーメッセージ');
    });

    it('should handle AxiosError without response', () => {
      const error: AxiosError = {
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Request failed',
        toJSON: () => ({}),
        config: {} as any,
      };

      const result = extractErrorMessage(error);
      expect(result).toBe('Request failed');
    });

    it('should handle AxiosError with response but no data.message and no status 401', () => {
      const error: AxiosError = {
        response: {
          status: 500,
          statusText: 'Internal Server Error',
          headers: {},
          data: {},
          config: {} as any,
        },
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Server Error',
        toJSON: () => ({}),
      };

      const result = extractErrorMessage(error);
      expect(result).toBe('Server Error');
    });

    it('should handle error object with empty message property', () => {
      const error = { message: '' };
      const result = extractErrorMessage(error, 'Default message');
      expect(result).toBe('Default message');
    });

    it('should handle error object with undefined message property', () => {
      const error = { message: undefined };
      const result = extractErrorMessage(error, 'Default message');
      expect(result).toBe('Default message');
    });

    it('should handle Error object with empty message', () => {
      const error = new Error('');
      const result = extractErrorMessage(error, 'Default message');
      expect(result).toBe('Default message');
    });

    it('should prioritize response.data.message over status 401', () => {
      const error: AxiosError<{ message: string }> = {
        response: {
          data: {
            message: 'Custom error message',
          },
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: {} as any,
        },
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Request failed',
        toJSON: () => ({}),
      };

      const result = extractErrorMessage(error);
      expect(result).toBe('Custom error message');
    });

    it('should handle case-insensitive matching for Invalid credentials', () => {
      const error = new Error('INVALID CREDENTIALS');
      const result = extractErrorMessage(error);
      expect(result).toBe('メールアドレスまたはパスワードが正しくありません');
    });

    it('should handle case-insensitive matching for Unauthorized', () => {
      const error = new Error('UNAUTHORIZED');
      const result = extractErrorMessage(error);
      expect(result).toBe('メールアドレスまたはパスワードが正しくありません');
    });
  });

  describe('createErrorFromApiError', () => {
    it('should create Error object from AxiosError with message', () => {
      const error: AxiosError<{ message: string }> = {
        response: {
          data: {
            message: 'API error message',
          },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any,
        },
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Request failed',
        toJSON: () => ({}),
      };

      const result = createErrorFromApiError(error);
      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('API error message');
    });

    it('should create Error object with translated message for Invalid credentials', () => {
      const error: AxiosError<{ message: string }> = {
        response: {
          data: {
            message: 'Invalid credentials',
          },
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: {} as any,
        },
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Request failed',
        toJSON: () => ({}),
      };

      const result = createErrorFromApiError(error);
      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('メールアドレスまたはパスワードが正しくありません');
    });

    it('should create Error object from Error instance', () => {
      const error = new Error('Standard error');
      const result = createErrorFromApiError(error);
      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('Standard error');
    });

    it('should create Error object with default message when error has no message', () => {
      const error = {};
      const result = createErrorFromApiError(error, 'Default error');
      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('Default error');
    });

    it('should use default defaultMessage when not provided', () => {
      const error = {};
      const result = createErrorFromApiError(error);
      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('エラーが発生しました');
    });

    it('should create Error object from error object with message property', () => {
      const error = { message: 'Custom error' };
      const result = createErrorFromApiError(error);
      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('Custom error');
    });

    it('should create Error object with translated message for 401 status', () => {
      const error: AxiosError = {
        response: {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          data: {},
          config: {} as any,
        },
        isAxiosError: true,
        name: 'AxiosError',
        message: 'Request failed',
        toJSON: () => ({}),
      };

      const result = createErrorFromApiError(error);
      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('メールアドレスまたはパスワードが正しくありません');
    });

    it('should create Error object with translated message for Organization not found', () => {
      const error = new Error('Organization not found');
      const result = createErrorFromApiError(error);
      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('組織が見つかりません');
    });
  });
});
