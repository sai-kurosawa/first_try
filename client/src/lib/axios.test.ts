import axios from 'axios';
import { AXIOS_INSTANCE, customInstance } from './axios';
import { useAuthStore } from '@/store/useAuthStore';

// モックの設定
jest.mock('axios', () => {
  const originalAxios = jest.requireActual('axios');
  return {
    ...originalAxios,
    create: jest.fn(() => {
      const instance: any = jest.fn(() => Promise.resolve({ data: {} }));
      instance.interceptors = {
        request: { use: jest.fn() },
        response: { use: jest.fn() },
      };
      return instance;
    }),
    CancelToken: {
      source: jest.fn(() => ({
        token: 'mock-token',
        cancel: jest.fn(),
      })),
    },
  };
});

describe('AXIOS_INSTANCE', () => {
  it('should be created with correct config', () => {
    expect(axios.create).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    );
  });

  describe('request interceptors', () => {
    // リクエストインターセプターの登録関数を取得（一度だけ）
    const requestCalls = (AXIOS_INSTANCE.interceptors.request.use as jest.Mock).mock.calls;
    const requestInterceptor = requestCalls[0]?.[0];
    const requestErrorInterceptor = requestCalls[0]?.[1];

    it('should add Authorization header if token exists', () => {
      useAuthStore.setState({ token: 'test-token' });
      const config = { headers: {} };
      const result = requestInterceptor(config);
      expect(result.headers.Authorization).toBe('Bearer test-token');
    });

    it('should not add Authorization header if token does not exist', () => {
      useAuthStore.setState({ token: null });
      const config = { headers: {} };
      const result = requestInterceptor(config);
      expect(result.headers.Authorization).toBeUndefined();
    });

    it('should reject error in request error handler', async () => {
      const error = new Error('Request error');
      await expect(requestErrorInterceptor(error)).rejects.toThrow('Request error');
    });
  });

  describe('response interceptors', () => {
    // レスポンスインターセプターの登録関数を取得（一度だけ）
    const responseCalls = (AXIOS_INSTANCE.interceptors.response.use as jest.Mock).mock.calls;
    const responseInterceptor = responseCalls[0]?.[0];
    const responseErrorInterceptor = responseCalls[0]?.[1];

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should return response as-is on success', () => {
      const response = { data: { test: 'value' }, status: 200 };
      const result = responseInterceptor(response);
      expect(result).toEqual(response);
    });

    it('should call logout and reject on 401 error', async () => {
      const logoutSpy = jest.spyOn(useAuthStore.getState(), 'logout');
      const error = { response: { status: 401 } };

      await expect(responseErrorInterceptor(error)).rejects.toEqual(error);
      expect(logoutSpy).toHaveBeenCalled();
    });

    it('should reject without logout on non-401 error', async () => {
      const logoutSpy = jest.spyOn(useAuthStore.getState(), 'logout');
      const error = { response: { status: 500 } };

      await expect(responseErrorInterceptor(error)).rejects.toEqual(error);
      expect(logoutSpy).not.toHaveBeenCalled();
    });

    it('should reject without logout on error without response', async () => {
      const logoutSpy = jest.spyOn(useAuthStore.getState(), 'logout');
      const error = { message: 'Network error' };

      await expect(responseErrorInterceptor(error)).rejects.toEqual(error);
      expect(logoutSpy).not.toHaveBeenCalled();
    });
  });
});

describe('customInstance', () => {
  it('should call AXIOS_INSTANCE with correct arguments', async () => {
    const config = { url: '/test', method: 'GET' };
    const options = { headers: { 'X-Custom': 'value' } };

    await customInstance(config, options);

    expect(AXIOS_INSTANCE).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/test',
        method: 'GET',
        headers: { 'X-Custom': 'value' },
        cancelToken: 'mock-token',
      }),
    );
  });

  it('should return data property from response', async () => {
    (AXIOS_INSTANCE as unknown as jest.Mock).mockResolvedValueOnce({
      data: { result: 'success' },
    });

    const result = await customInstance({ url: '/test' });
    expect(result).toEqual({ result: 'success' });
  });

  it('should have a cancel method', () => {
    const promise = customInstance({ url: '/test' });
    expect(promise).toHaveProperty('cancel');
    // @ts-ignore
    expect(typeof promise.cancel).toBe('function');
  });

  it('should call source.cancel when cancel is invoked', () => {
    const mockCancel = jest.fn();
    (axios.CancelToken.source as jest.Mock).mockReturnValueOnce({
      token: 'mock-token',
      cancel: mockCancel,
    });

    const promise = customInstance({ url: '/test' });
    // @ts-ignore
    promise.cancel();

    expect(mockCancel).toHaveBeenCalledWith('Query was cancelled');
  });
});
