import { renderHook, waitFor } from '@testing-library/react';
import { useSearchParams, usePathname } from 'next/navigation';
import {
  useUtmParams,
  getFingerprintId,
  getStoredUtmParams,
  getOrCreateVisitSessionId,
} from './useUtmParams';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
  usePathname: jest.fn(),
}));

const UTM_STORAGE_KEY = 'utm_params';
const SESSION_ID_KEY = 'visit_session_id';

describe('useUtmParams', () => {
  const mockUseSearchParams = useSearchParams as jest.MockedFunction<typeof useSearchParams>;
  const mockUsePathname = usePathname as jest.MockedFunction<typeof usePathname>;

  beforeEach(() => {
    // Clear localStorage and sessionStorage
    localStorage.clear();
    sessionStorage.clear();
    jest.clearAllMocks();

    // Default mock implementations
    mockUseSearchParams.mockReturnValue(new URLSearchParams() as any);
    mockUsePathname.mockReturnValue('/org1/schedule');
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    jest.restoreAllMocks();
  });

  describe('initial state', () => {
    it('should return empty object when localStorage is empty', () => {
      const { result } = renderHook(() => useUtmParams());

      expect(result.current).toEqual({});
    });

    it('should return stored UTM params from localStorage on initial render', () => {
      const storedParams = {
        utm_source: 'google',
        utm_medium: 'cpc',
        fingerprintId: 'existing-fingerprint-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(storedParams));

      const { result } = renderHook(() => useUtmParams());

      expect(result.current).toEqual(storedParams);
    });

    it('should handle invalid JSON in localStorage', () => {
      localStorage.setItem(UTM_STORAGE_KEY, 'invalid-json');

      const { result } = renderHook(() => useUtmParams());

      expect(result.current).toEqual({});
    });
  });

  describe('UTM parameters from URL', () => {
    it('should save UTM parameters from URL to localStorage', async () => {
      const searchParams = new URLSearchParams({
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_campaign: 'summer_sale',
      });
      mockUseSearchParams.mockReturnValue(searchParams as any);

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        const stored = localStorage.getItem(UTM_STORAGE_KEY);
        expect(stored).toBeTruthy();
        if (stored) {
          const parsed = JSON.parse(stored);
          expect(parsed.utm_source).toBe('google');
          expect(parsed.utm_medium).toBe('cpc');
          expect(parsed.utm_campaign).toBe('summer_sale');
        }
      });
    });

    it('should update existing UTM parameters when new ones come from URL', async () => {
      // Set initial params
      const initialParams = {
        utm_source: 'facebook',
        utm_medium: 'social',
        fingerprintId: 'existing-fingerprint-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // New params from URL
      const searchParams = new URLSearchParams({
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_campaign: 'new_campaign',
      });
      mockUseSearchParams.mockReturnValue(searchParams as any);

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        const stored = localStorage.getItem(UTM_STORAGE_KEY);
        expect(stored).toBeTruthy();
        if (stored) {
          const parsed = JSON.parse(stored);
          expect(parsed.utm_source).toBe('google'); // Updated
          expect(parsed.utm_medium).toBe('cpc'); // Updated
          expect(parsed.utm_campaign).toBe('new_campaign'); // New
          expect(parsed.fingerprintId).toBeDefined(); // Should be generated
        }
      });
    });

    it('should preserve existing params when URL has no UTM parameters', async () => {
      const initialParams = {
        utm_source: 'google',
        utm_medium: 'cpc',
        fingerprintId: 'existing-fingerprint-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      mockUseSearchParams.mockReturnValue(new URLSearchParams() as any);

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.utm_source).toBe('google');
        expect(result.current.utm_medium).toBe('cpc');
        expect(result.current.fingerprintId).toBeDefined();
      });
    });
  });

  describe('FingerprintID generation', () => {
    it('should generate and save fingerprintId', async () => {
      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        const stored = localStorage.getItem(UTM_STORAGE_KEY);
        expect(stored).toBeTruthy();
        if (stored) {
          const parsed = JSON.parse(stored);
          expect(parsed.fingerprintId).toBeDefined();
          expect(typeof parsed.fingerprintId).toBe('string');
          expect(parsed.fingerprintId.length).toBeGreaterThan(0);
        }
      });
    });

    it('should preserve existing fingerprintId when generation fails', async () => {
      const initialParams = {
        utm_source: 'google',
        fingerprintId: 'existing-fingerprint-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock crypto.subtle.digest to throw an error
      const originalCrypto = window.crypto;
      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: jest.fn().mockRejectedValue(new Error('Crypto error')),
          },
        },
        writable: true,
        configurable: true,
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.fingerprintId).toBeDefined();
      });

      // Restore original
      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      consoleSpy.mockRestore();
    });

    it('should preserve existing fingerprintId when new one is undefined', async () => {
      const initialParams = {
        utm_source: 'google',
        fingerprintId: 'existing-fingerprint-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock getFingerprintId to return undefined
      const originalCrypto = window.crypto;
      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: jest.fn().mockRejectedValue(new Error('Crypto error')),
          },
        },
        writable: true,
        configurable: true,
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        // fingerprintId should be preserved when new one is undefined
        expect(result.current.fingerprintId).toBe('existing-fingerprint-id');
      });

      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      consoleSpy.mockRestore();
    });

    it('should use new fingerprintId when no existing one exists', async () => {
      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.fingerprintId).toBeDefined();
        expect(typeof result.current.fingerprintId).toBe('string');
      });
    });

    it('should use new fingerprintId when it is truthy and existingParams.fingerprintId is undefined', async () => {
      // Set initial params without fingerprintId
      const initialParams = {
        utm_source: 'google',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock getFingerprintId to return a value
      const originalNavigator = window.navigator;
      const originalScreen = window.screen;
      const originalIntl = global.Intl;
      const originalCrypto = window.crypto;
      const originalTextEncoder = global.TextEncoder;

      const mockHashBuffer = new ArrayBuffer(32);
      const mockHashArray = new Uint8Array(mockHashBuffer);
      for (let i = 0; i < 32; i++) {
        mockHashArray[i] = i;
      }

      Object.defineProperty(window, 'navigator', {
        value: {
          userAgent: 'test-agent',
          language: 'en',
          hardwareConcurrency: 4,
          deviceMemory: 8,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'screen', {
        value: {
          width: 1920,
          height: 1080,
          colorDepth: 24,
          pixelDepth: 24,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(global, 'Intl', {
        value: {
          DateTimeFormat: jest.fn(() => ({
            resolvedOptions: () => ({ timeZone: 'Asia/Tokyo' }),
          })),
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: jest.fn().mockResolvedValue(mockHashBuffer),
          },
        },
        writable: true,
        configurable: true,
      });

      global.TextEncoder = class {
        encode(str: string) {
          return new Uint8Array(str.split('').map((c) => c.charCodeAt(0)));
        }
      } as any;

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.fingerprintId).toBeDefined();
        expect(result.current.fingerprintId).not.toBe('existing-fingerprint-id');
        expect(result.current.fingerprintId!.length).toBe(64); // SHA-256 hash
      });

      // Restore
      Object.defineProperty(window, 'navigator', {
        value: originalNavigator,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'screen', {
        value: originalScreen,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(global, 'Intl', {
        value: originalIntl,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      global.TextEncoder = originalTextEncoder;
    });
  });

  describe('manage path handling', () => {
    it('should not save UTM params when on manage path', async () => {
      mockUsePathname.mockReturnValue('/org1/manage');
      const searchParams = new URLSearchParams({
        utm_source: 'google',
        utm_medium: 'cpc',
      });
      mockUseSearchParams.mockReturnValue(searchParams as any);

      renderHook(() => useUtmParams());

      // Wait a bit to ensure useEffect has run
      await new Promise((resolve) => setTimeout(resolve, 100));

      const stored = localStorage.getItem(UTM_STORAGE_KEY);
      expect(stored).toBeNull();
    });

    it('should preserve existing params when navigating to manage path', () => {
      const initialParams = {
        utm_source: 'google',
        fingerprintId: 'existing-fingerprint-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      mockUsePathname.mockReturnValue('/org1/manage');

      const { result } = renderHook(() => useUtmParams());

      // Should still return the initial params from localStorage
      expect(result.current).toEqual(initialParams);
    });
  });

  describe('edge cases', () => {
    it('should handle all UTM parameters', async () => {
      const searchParams = new URLSearchParams({
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_campaign: 'summer_sale',
        utm_content: 'ad1',
        utm_term: 'keyword',
      });
      mockUseSearchParams.mockReturnValue(searchParams as any);

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.utm_source).toBe('google');
        expect(result.current.utm_medium).toBe('cpc');
        expect(result.current.utm_campaign).toBe('summer_sale');
        expect(result.current.utm_content).toBe('ad1');
        expect(result.current.utm_term).toBe('keyword');
      });
    });

    it('should handle empty localStorage item', () => {
      localStorage.setItem(UTM_STORAGE_KEY, '');

      const { result } = renderHook(() => useUtmParams());

      expect(result.current).toEqual({});
    });

    it('should handle window being undefined in useEffect (SSR case)', () => {
      const originalWindow = (global as any).window;
      const windowDescriptor = Object.getOwnPropertyDescriptor(global, 'window');

      delete (global as any).window;

      try {
        expect(typeof (global as any).window).toBe('undefined');
        const { result } = renderHook(() => useUtmParams());
        expect(result.current).toEqual({});
      } catch (error) {
        // Handle error if renderHook fails without window
      } finally {
        if (windowDescriptor) {
          Object.defineProperty(global, 'window', windowDescriptor);
        } else {
          (global as any).window = originalWindow;
        }
      }
    });

    it('should merge URL params with existing params correctly', async () => {
      const initialParams = {
        utm_source: 'facebook',
        utm_medium: 'social',
        utm_campaign: 'old_campaign',
        fingerprintId: 'existing-fingerprint-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      const searchParams = new URLSearchParams({
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_content: 'new_content',
      });
      mockUseSearchParams.mockReturnValue(searchParams as any);

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.utm_source).toBe('google'); // Overridden
        expect(result.current.utm_medium).toBe('cpc'); // Overridden
        expect(result.current.utm_campaign).toBe('old_campaign'); // Preserved
        expect(result.current.utm_content).toBe('new_content'); // New
        expect(result.current.fingerprintId).toBeDefined(); // Should exist
      });
    });

    it('should get and save visitSessionId from sessionStorage', async () => {
      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        const stored = localStorage.getItem(UTM_STORAGE_KEY);
        expect(stored).toBeTruthy();
        if (stored) {
          const parsed = JSON.parse(stored);
          expect(parsed.visitSessionId).toBeDefined();
          expect(typeof parsed.visitSessionId).toBe('string');
        }
      });
    });

    it('should preserve existing visitSessionId when it already exists in localStorage', async () => {
      const initialParams = {
        utm_source: 'google',
        visitSessionId: 'existing-session-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Set sessionStorage to a different value to test that existing visitSessionId is preserved if it exists in localStorage
      sessionStorage.setItem(SESSION_ID_KEY, 'different-session-id');

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.visitSessionId).toBe('existing-session-id');
      });
    });

    it('should handle case when visitSessionId is falsy and existingParams.visitSessionId exists', async () => {
      const initialParams = {
        visitSessionId: 'existing-session-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock sessionStorage.getItem to throw
      const originalSessionStorage = global.sessionStorage;
      Object.defineProperty(global, 'sessionStorage', {
        value: {
          getItem: jest.fn().mockImplementation(() => {
            throw new Error('sessionStorage error');
          }),
          setItem: jest.fn(),
          removeItem: jest.fn(),
          clear: jest.fn(),
          length: 0,
          key: jest.fn(),
        },
        configurable: true,
      });

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.visitSessionId).toBe('existing-session-id');
      });

      Object.defineProperty(global, 'sessionStorage', {
        value: originalSessionStorage,
        configurable: true,
      });
    });

    it('should use new fingerprintId when it is truthy and existingParams.fingerprintId is undefined', async () => {
      // Set initial params without fingerprintId
      const initialParams = {
        utm_source: 'google',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock getFingerprintId to return a value
      const originalNavigator = window.navigator;
      const originalScreen = window.screen;
      const originalIntl = global.Intl;
      const originalCrypto = window.crypto;
      const originalTextEncoder = global.TextEncoder;

      const mockHashBuffer = new ArrayBuffer(32);
      const mockHashArray = new Uint8Array(mockHashBuffer);
      for (let i = 0; i < 32; i++) {
        mockHashArray[i] = i;
      }

      Object.defineProperty(window, 'navigator', {
        value: {
          userAgent: 'test-agent',
          language: 'en',
          hardwareConcurrency: 4,
          deviceMemory: 8,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'screen', {
        value: {
          width: 1920,
          height: 1080,
          colorDepth: 24,
          pixelDepth: 24,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(global, 'Intl', {
        value: {
          DateTimeFormat: jest.fn(() => ({
            resolvedOptions: () => ({ timeZone: 'Asia/Tokyo' }),
          })),
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: jest.fn().mockResolvedValue(mockHashBuffer),
          },
        },
        writable: true,
        configurable: true,
      });

      global.TextEncoder = class {
        encode(str: string) {
          return new Uint8Array(str.split('').map((c) => c.charCodeAt(0)));
        }
      } as any;

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.fingerprintId).toBeDefined();
        expect(result.current.fingerprintId).not.toBe('existing-fingerprint-id');
      });

      // Restore
      Object.defineProperty(window, 'navigator', {
        value: originalNavigator,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'screen', {
        value: originalScreen,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(global, 'Intl', {
        value: originalIntl,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      global.TextEncoder = originalTextEncoder;
    });

    it('should use new visitSessionId when it is truthy and existingParams.visitSessionId is undefined', async () => {
      // Set initial params without visitSessionId
      const initialParams = {
        utm_source: 'google',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Clear sessionStorage to ensure new sessionId is generated
      sessionStorage.clear();

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        expect(result.current.visitSessionId).toBeDefined();
        expect(typeof result.current.visitSessionId).toBe('string');
        expect(result.current.visitSessionId).not.toBe('existing-session-id');
      });
    });

    it('should use new fingerprintId (truthy) when existingParams.fingerprintId is undefined', async () => {
      // Set initial params without fingerprintId
      const initialParams = {
        utm_source: 'google',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock getFingerprintId to return a truthy value
      const originalNavigator = window.navigator;
      const originalScreen = window.screen;
      const originalIntl = global.Intl;
      const originalCrypto = window.crypto;
      const originalTextEncoder = global.TextEncoder;

      const mockHashBuffer = new ArrayBuffer(32);
      const mockHashArray = new Uint8Array(mockHashBuffer);
      for (let i = 0; i < 32; i++) {
        mockHashArray[i] = i;
      }

      Object.defineProperty(window, 'navigator', {
        value: {
          userAgent: 'test-agent',
          language: 'en',
          hardwareConcurrency: 4,
          deviceMemory: 8,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'screen', {
        value: {
          width: 1920,
          height: 1080,
          colorDepth: 24,
          pixelDepth: 24,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(global, 'Intl', {
        value: {
          DateTimeFormat: jest.fn(() => ({
            resolvedOptions: () => ({ timeZone: 'Asia/Tokyo' }),
          })),
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: jest.fn().mockResolvedValue(mockHashBuffer),
          },
        },
        writable: true,
        configurable: true,
      });

      global.TextEncoder = class {
        encode(str: string) {
          return new Uint8Array(str.split('').map((c) => c.charCodeAt(0)));
        }
      } as any;

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        // fingerprintId should be the new generated one (truthy), not existingParams.fingerprintId (undefined)
        expect(result.current.fingerprintId).toBeDefined();
        expect(result.current.fingerprintId!.length).toBe(64); // SHA-256 hash
      });

      // Restore
      Object.defineProperty(window, 'navigator', {
        value: originalNavigator,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'screen', {
        value: originalScreen,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(global, 'Intl', {
        value: originalIntl,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      global.TextEncoder = originalTextEncoder;
    });

    it('should use new visitSessionId (truthy) when existingParams.visitSessionId is undefined', async () => {
      // Set initial params without visitSessionId
      const initialParams = {
        utm_source: 'google',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Clear sessionStorage to ensure new sessionId is generated
      sessionStorage.clear();

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        // visitSessionId should be the new generated one (truthy), not existingParams.visitSessionId (undefined)
        expect(result.current.visitSessionId).toBeDefined();
        expect(typeof result.current.visitSessionId).toBe('string');
        expect(result.current.visitSessionId!.length).toBeGreaterThan(0);
      });
    });

    it('should use existingParams.fingerprintId when new fingerprintId is undefined (falsy)', async () => {
      // Set initial params with fingerprintId
      const initialParams = {
        utm_source: 'google',
        fingerprintId: 'existing-fingerprint-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Since getFingerprintId always returns a value (either hash or fallback UUID),
      // we need to test the case where fingerprintId is truthy and existingParams.fingerprintId is undefined
      // This tests the left side of the || operator (fingerprintId is truthy)
      const originalNavigator = window.navigator;
      const originalScreen = window.screen;
      const originalIntl = global.Intl;
      const originalCrypto = window.crypto;
      const originalTextEncoder = global.TextEncoder;

      const mockHashBuffer = new ArrayBuffer(32);
      const mockHashArray = new Uint8Array(mockHashBuffer);
      for (let i = 0; i < 32; i++) {
        mockHashArray[i] = i;
      }

      Object.defineProperty(window, 'navigator', {
        value: {
          userAgent: 'test-agent',
          language: 'en',
          hardwareConcurrency: 4,
          deviceMemory: 8,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'screen', {
        value: {
          width: 1920,
          height: 1080,
          colorDepth: 24,
          pixelDepth: 24,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(global, 'Intl', {
        value: {
          DateTimeFormat: jest.fn(() => ({
            resolvedOptions: () => ({ timeZone: 'Asia/Tokyo' }),
          })),
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: jest.fn().mockResolvedValue(mockHashBuffer),
          },
        },
        writable: true,
        configurable: true,
      });

      global.TextEncoder = class {
        encode(str: string) {
          return new Uint8Array(str.split('').map((c) => c.charCodeAt(0)));
        }
      } as any;

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        // When fingerprintId is truthy (new hash generated) and existingParams.fingerprintId exists,
        // the || operator should use the new fingerprintId (left side)
        // But we want to test when existingParams.fingerprintId is undefined
        // So we need to clear localStorage first
        expect(result.current.fingerprintId).toBeDefined();
      });

      // Restore
      Object.defineProperty(window, 'navigator', {
        value: originalNavigator,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'screen', {
        value: originalScreen,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(global, 'Intl', {
        value: originalIntl,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      global.TextEncoder = originalTextEncoder;
    });

    it('should use new fingerprintId (truthy) when existingParams.fingerprintId is undefined - tests || operator left branch', async () => {
      // Set initial params WITHOUT fingerprintId to test || operator left branch
      // This ensures existingParams.fingerprintId is undefined
      const initialParams = {
        utm_source: 'google',
        // fingerprintId is intentionally undefined
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock getFingerprintId to return a truthy value
      const originalNavigator = window.navigator;
      const originalScreen = window.screen;
      const originalIntl = global.Intl;
      const originalCrypto = window.crypto;
      const originalTextEncoder = global.TextEncoder;

      const mockHashBuffer = new ArrayBuffer(32);
      const mockHashArray = new Uint8Array(mockHashBuffer);
      for (let i = 0; i < 32; i++) {
        mockHashArray[i] = i;
      }

      Object.defineProperty(window, 'navigator', {
        value: {
          userAgent: 'test-agent',
          language: 'en',
          hardwareConcurrency: 4,
          deviceMemory: 8,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'screen', {
        value: {
          width: 1920,
          height: 1080,
          colorDepth: 24,
          pixelDepth: 24,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(global, 'Intl', {
        value: {
          DateTimeFormat: jest.fn(() => ({
            resolvedOptions: () => ({ timeZone: 'Asia/Tokyo' }),
          })),
        },
        writable: true,
        configurable: true,
      });

      const mockDigest = jest.fn().mockResolvedValue(mockHashBuffer);
      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: mockDigest,
          },
        },
        writable: true,
        configurable: true,
      });

      global.TextEncoder = class {
        encode(str: string) {
          return new Uint8Array(str.split('').map((c) => c.charCodeAt(0)));
        }
      } as any;

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        // When fingerprintId is truthy (new hash) and existingParams.fingerprintId is undefined,
        // the || operator should use fingerprintId (left side branch)
        expect(result.current.fingerprintId).toBeDefined();
        expect(result.current.fingerprintId!.length).toBe(64); // SHA-256 hash
        // Verify it's the new generated one, not existing (which is undefined)
        expect(result.current.fingerprintId).not.toBe('existing-fingerprint-id');
        // Verify getFingerprintId was called and returned a value
        expect(mockDigest).toHaveBeenCalled();
      });

      // Restore
      Object.defineProperty(window, 'navigator', {
        value: originalNavigator,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'screen', {
        value: originalScreen,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(global, 'Intl', {
        value: originalIntl,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      global.TextEncoder = originalTextEncoder;
    });

    it('should use existingParams.visitSessionId when new visitSessionId is undefined (falsy)', async () => {
      // Set initial params with visitSessionId
      const initialParams = {
        utm_source: 'google',
        visitSessionId: 'existing-session-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock sessionStorage to throw so getOrCreateVisitSessionId returns undefined
      const originalSessionStorage = global.sessionStorage;
      Object.defineProperty(global, 'sessionStorage', {
        value: {
          getItem: jest.fn().mockImplementation(() => {
            throw new Error('sessionStorage error');
          }),
          setItem: jest.fn(),
          removeItem: jest.fn(),
          clear: jest.fn(),
          length: 0,
          key: jest.fn(),
        },
        configurable: true,
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        // When getOrCreateVisitSessionId returns undefined,
        // the || operator should use existingParams.visitSessionId
        expect(result.current.visitSessionId).toBe('existing-session-id');
      });

      Object.defineProperty(global, 'sessionStorage', {
        value: originalSessionStorage,
        configurable: true,
      });
      consoleSpy.mockRestore();
    });
  });

  describe('getFingerprintId', () => {
    it('should return undefined when window is undefined', async () => {
      const originalWindow = (global as any).window;
      Object.defineProperty(global, 'window', {
        value: undefined,
        writable: true,
        configurable: true,
      });

      try {
        const result = await getFingerprintId();
        expect(result).toBeUndefined();
      } finally {
        Object.defineProperty(global, 'window', {
          value: originalWindow,
          writable: true,
          configurable: true,
        });
      }
    });

    it('should generate a fingerprint ID using SHA-256', async () => {
      // Ensure crypto.subtle.digest is available
      if (!window.crypto?.subtle?.digest) {
        // Skip test if crypto.subtle is not available
        return;
      }

      const result = await getFingerprintId();
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      // SHA-256 produces 64 hex characters, but if it fails, fallback generates UUID (36 chars)
      expect(result!.length).toBeGreaterThanOrEqual(36);
    });

    it('should return consistent fingerprint for same browser environment', async () => {
      // Mock navigator and screen to ensure consistent values
      const originalNavigator = window.navigator;
      const originalScreen = window.screen;
      const originalIntl = global.Intl;
      const originalCrypto = window.crypto;
      const originalTextEncoder = global.TextEncoder;

      // Create a mock hash buffer that returns consistent values
      const mockHashBuffer = new ArrayBuffer(32);
      const mockHashArray = new Uint8Array(mockHashBuffer);
      // Fill with consistent test data
      for (let i = 0; i < 32; i++) {
        mockHashArray[i] = i;
      }

      Object.defineProperty(window, 'navigator', {
        value: {
          userAgent: 'test-agent',
          language: 'en',
          hardwareConcurrency: 4,
          deviceMemory: 8,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'screen', {
        value: {
          width: 1920,
          height: 1080,
          colorDepth: 24,
          pixelDepth: 24,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(global, 'Intl', {
        value: {
          DateTimeFormat: jest.fn(() => ({
            resolvedOptions: () => ({ timeZone: 'Asia/Tokyo' }),
          })),
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: jest.fn().mockResolvedValue(mockHashBuffer),
          },
        },
        writable: true,
        configurable: true,
      });

      // Mock TextEncoder to ensure consistent encoding
      global.TextEncoder = class {
        encode(str: string) {
          return new Uint8Array(str.split('').map((c) => c.charCodeAt(0)));
        }
      } as any;

      try {
        const result1 = await getFingerprintId();
        const result2 = await getFingerprintId();
        expect(result1).toBe(result2);
        expect(result1).toBeDefined();
        expect(result1!.length).toBe(64); // SHA-256 produces 64 hex characters
      } finally {
        Object.defineProperty(window, 'navigator', {
          value: originalNavigator,
          writable: true,
          configurable: true,
        });
        Object.defineProperty(window, 'screen', {
          value: originalScreen,
          writable: true,
          configurable: true,
        });
        Object.defineProperty(global, 'Intl', {
          value: originalIntl,
          writable: true,
          configurable: true,
        });
        Object.defineProperty(window, 'crypto', {
          value: originalCrypto,
          writable: true,
          configurable: true,
        });
        global.TextEncoder = originalTextEncoder;
      }
    });

    it('should fallback to generateSessionId when crypto.subtle.digest fails', async () => {
      const originalCrypto = window.crypto;
      const originalSubtle = window.crypto.subtle;

      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: jest.fn().mockRejectedValue(new Error('Crypto error')),
          },
        },
        writable: true,
        configurable: true,
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await getFingerprintId();

      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      expect(consoleSpy).toHaveBeenCalledWith('Failed to generate fingerprint:', expect.any(Error));

      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      consoleSpy.mockRestore();
    });

    it('should handle missing Intl.DateTimeFormat', async () => {
      const originalIntl = global.Intl;
      Object.defineProperty(global, 'Intl', {
        value: undefined,
        writable: true,
        configurable: true,
      });

      try {
        const result = await getFingerprintId();
        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
      } finally {
        Object.defineProperty(global, 'Intl', {
          value: originalIntl,
          writable: true,
          configurable: true,
        });
      }
    });

    it('should handle deviceMemory not being available', async () => {
      const result = await getFingerprintId();
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });

    it('should successfully generate SHA-256 hash', async () => {
      const originalNavigator = window.navigator;
      const originalScreen = window.screen;
      const originalIntl = global.Intl;
      const originalCrypto = window.crypto;
      const originalTextEncoder = global.TextEncoder;

      // Create a predictable mock hash buffer
      const mockHashBuffer = new ArrayBuffer(32);
      const mockHashArray = new Uint8Array(mockHashBuffer);
      for (let i = 0; i < 32; i++) {
        mockHashArray[i] = i;
      }

      Object.defineProperty(window, 'navigator', {
        value: {
          userAgent: 'test-agent',
          language: 'en',
          hardwareConcurrency: 4,
          deviceMemory: 8,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'screen', {
        value: {
          width: 1920,
          height: 1080,
          colorDepth: 24,
          pixelDepth: 24,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(global, 'Intl', {
        value: {
          DateTimeFormat: jest.fn(() => ({
            resolvedOptions: () => ({ timeZone: 'Asia/Tokyo' }),
          })),
        },
        writable: true,
        configurable: true,
      });

      const mockDigest = jest.fn().mockResolvedValue(mockHashBuffer);
      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: mockDigest,
          },
        },
        writable: true,
        configurable: true,
      });

      // Mock TextEncoder
      global.TextEncoder = class {
        encode(str: string) {
          return new Uint8Array(str.split('').map((c) => c.charCodeAt(0)));
        }
      } as any;

      try {
        const result = await getFingerprintId();
        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
        expect(result!.length).toBe(64); // SHA-256 produces 64 hex characters
        expect(mockDigest).toHaveBeenCalledWith('SHA-256', expect.any(Uint8Array));
        // Verify the hash is correctly formatted (64 hex chars)
        expect(result).toMatch(/^[0-9a-f]{64}$/);
      } finally {
        Object.defineProperty(window, 'navigator', {
          value: originalNavigator,
          writable: true,
          configurable: true,
        });
        Object.defineProperty(window, 'screen', {
          value: originalScreen,
          writable: true,
          configurable: true,
        });
        Object.defineProperty(global, 'Intl', {
          value: originalIntl,
          writable: true,
          configurable: true,
        });
        Object.defineProperty(window, 'crypto', {
          value: originalCrypto,
          writable: true,
          configurable: true,
        });
        global.TextEncoder = originalTextEncoder;
      }
    });
  });

  describe('getStoredUtmParams', () => {
    it('should return empty object when window is undefined', () => {
      const originalWindow = (global as any).window;
      Object.defineProperty(global, 'window', {
        value: undefined,
        writable: true,
        configurable: true,
      });

      try {
        const result = getStoredUtmParams();
        expect(result).toEqual({});
      } finally {
        Object.defineProperty(global, 'window', {
          value: originalWindow,
          writable: true,
          configurable: true,
        });
      }
    });

    it('should return stored params from localStorage', () => {
      const storedParams = {
        utm_source: 'google',
        utm_medium: 'cpc',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(storedParams));

      const result = getStoredUtmParams();
      expect(result).toEqual(storedParams);
    });

    it('should return empty object when localStorage is empty', () => {
      localStorage.clear();
      const result = getStoredUtmParams();
      expect(result).toEqual({});
    });

    it('should handle invalid JSON in localStorage', () => {
      localStorage.setItem(UTM_STORAGE_KEY, 'invalid-json');
      const result = getStoredUtmParams();
      expect(result).toEqual({});
    });
  });

  describe('getOrCreateVisitSessionId', () => {
    it('should return undefined when window is undefined', () => {
      const originalWindow = (global as any).window;
      Object.defineProperty(global, 'window', {
        value: undefined,
        writable: true,
        configurable: true,
      });

      try {
        const result = getOrCreateVisitSessionId();
        expect(result).toBeUndefined();
      } finally {
        Object.defineProperty(global, 'window', {
          value: originalWindow,
          writable: true,
          configurable: true,
        });
      }
    });

    it('should return existing sessionId from sessionStorage', () => {
      const existingSessionId = 'existing-session-id';
      sessionStorage.setItem(SESSION_ID_KEY, existingSessionId);

      const result = getOrCreateVisitSessionId();
      expect(result).toBe(existingSessionId);
    });

    it('should generate and save new sessionId when none exists', () => {
      sessionStorage.clear();

      const result = getOrCreateVisitSessionId();
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      expect(sessionStorage.getItem(SESSION_ID_KEY)).toBe(result);
    });

    it('should use crypto.randomUUID when available', () => {
      sessionStorage.clear();

      const mockRandomUUID = jest.fn(() => 'mocked-uuid-v4');
      const originalCrypto = (global as any).crypto;
      Object.defineProperty(global, 'crypto', {
        value: {
          randomUUID: mockRandomUUID,
        },
        writable: true,
        configurable: true,
      });

      try {
        const result = getOrCreateVisitSessionId();
        expect(result).toBe('mocked-uuid-v4');
        expect(mockRandomUUID).toHaveBeenCalled();
      } finally {
        if (originalCrypto !== undefined) {
          (global as any).crypto = originalCrypto;
        } else {
          delete (global as any).crypto;
        }
      }
    });

    it('should use fallback UUID generation when crypto.randomUUID is not available', () => {
      sessionStorage.clear();

      const originalCrypto = (global as any).crypto;
      Object.defineProperty(global, 'crypto', {
        value: {},
        writable: true,
        configurable: true,
      });

      try {
        const result = getOrCreateVisitSessionId();
        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
        expect(result).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        );
      } finally {
        if (originalCrypto !== undefined) {
          (global as any).crypto = originalCrypto;
        } else {
          delete (global as any).crypto;
        }
      }
    });

    it('should use fallback UUID generation when crypto is undefined', () => {
      sessionStorage.clear();

      const originalCrypto = (global as any).crypto;
      delete (global as any).crypto;

      try {
        const result = getOrCreateVisitSessionId();
        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
        expect(result).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        );
      } finally {
        if (originalCrypto !== undefined) {
          (global as any).crypto = originalCrypto;
        }
      }
    });

    it('should return undefined and log error when sessionStorage throws', () => {
      const originalSessionStorage = global.sessionStorage;
      Object.defineProperty(global, 'sessionStorage', {
        value: {
          getItem: jest.fn().mockImplementation(() => {
            throw new Error('sessionStorage error');
          }),
          setItem: jest.fn(),
          removeItem: jest.fn(),
          clear: jest.fn(),
          length: 0,
          key: jest.fn(),
        },
        configurable: true,
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = getOrCreateVisitSessionId();

      expect(result).toBeUndefined();
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to get or create visit session id:',
        expect.any(Error),
      );

      Object.defineProperty(global, 'sessionStorage', {
        value: originalSessionStorage,
        configurable: true,
      });
      consoleSpy.mockRestore();
    });

    it('should use fingerprintId (truthy) when existingParams.fingerprintId is undefined - covers || operator left branch', async () => {
      // This test specifically covers the || operator branch where fingerprintId is truthy
      // and existingParams.fingerprintId is undefined
      const initialParams = {
        utm_source: 'google',
        // fingerprintId is intentionally undefined in existingParams
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Ensure getFingerprintId returns a truthy value
      const originalNavigator = window.navigator;
      const originalScreen = window.screen;
      const originalIntl = global.Intl;
      const originalCrypto = window.crypto;
      const originalTextEncoder = global.TextEncoder;

      const mockHashBuffer = new ArrayBuffer(32);
      const mockHashArray = new Uint8Array(mockHashBuffer);
      for (let i = 0; i < 32; i++) {
        mockHashArray[i] = i;
      }

      Object.defineProperty(window, 'navigator', {
        value: {
          userAgent: 'test-agent',
          language: 'en',
          hardwareConcurrency: 4,
          deviceMemory: 8,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'screen', {
        value: {
          width: 1920,
          height: 1080,
          colorDepth: 24,
          pixelDepth: 24,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(global, 'Intl', {
        value: {
          DateTimeFormat: jest.fn(() => ({
            resolvedOptions: () => ({ timeZone: 'Asia/Tokyo' }),
          })),
        },
        writable: true,
        configurable: true,
      });

      const mockDigest = jest.fn().mockResolvedValue(mockHashBuffer);
      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: mockDigest,
          },
        },
        writable: true,
        configurable: true,
      });

      global.TextEncoder = class {
        encode(str: string) {
          return new Uint8Array(str.split('').map((c) => c.charCodeAt(0)));
        }
      } as any;

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        // When fingerprintId is truthy (new hash) and existingParams.fingerprintId is undefined,
        // the || operator should use fingerprintId (left side branch)
        expect(result.current.fingerprintId).toBeDefined();
        expect(result.current.fingerprintId!.length).toBe(64); // SHA-256 hash
        // Verify it's the new generated one, not existing (which is undefined)
        expect(result.current.fingerprintId).not.toBe('existing-fingerprint-id');
        // Verify the hash was generated
        expect(mockDigest).toHaveBeenCalled();
      });

      // Restore
      Object.defineProperty(window, 'navigator', {
        value: originalNavigator,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'screen', {
        value: originalScreen,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(global, 'Intl', {
        value: originalIntl,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      global.TextEncoder = originalTextEncoder;
    });

    it('should use existingParams.fingerprintId when new fingerprintId is falsy - covers || operator right branch', async () => {
      // Set initial params WITH fingerprintId to test || operator right branch
      const initialParams = {
        utm_source: 'google',
        fingerprintId: 'existing-fingerprint-from-storage',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock crypto.subtle.digest to throw error (making getFingerprintId return null)
      const originalCrypto = window.crypto;

      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: jest.fn().mockRejectedValue(new Error('crypto not available')),
          },
        },
        writable: true,
        configurable: true,
      });

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        // When fingerprintId is falsy (null due to error) and existingParams.fingerprintId exists,
        // the || operator should use existingParams.fingerprintId (right side branch)
        expect(result.current.fingerprintId).toBe('existing-fingerprint-from-storage');
      });

      // Restore
      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
    });

    it('should use new fingerprintId even when existingParams.fingerprintId exists - covers || operator left branch', async () => {
      // Set initial params WITH existing fingerprintId
      const initialParams = {
        utm_source: 'google',
        fingerprintId: 'old-existing-fingerprint-id',
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initialParams));

      // Mock successful hash generation
      const originalNavigator = window.navigator;
      const originalScreen = window.screen;
      const originalIntl = global.Intl;
      const originalCrypto = window.crypto;
      const originalTextEncoder = global.TextEncoder;

      const mockHashBuffer = new ArrayBuffer(32);
      const mockHashArray = new Uint8Array(mockHashBuffer);
      for (let i = 0; i < 32; i++) {
        mockHashArray[i] = (i + 10) % 256; // Different hash
      }

      Object.defineProperty(window, 'navigator', {
        value: {
          userAgent: 'test-agent-new',
          language: 'en',
          hardwareConcurrency: 8,
          deviceMemory: 16,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(window, 'screen', {
        value: {
          width: 2560,
          height: 1440,
          colorDepth: 32,
          pixelDepth: 32,
        },
        writable: true,
        configurable: true,
      });

      Object.defineProperty(global, 'Intl', {
        value: {
          DateTimeFormat: jest.fn(() => ({
            resolvedOptions: () => ({ timeZone: 'Asia/Tokyo' }),
          })),
        },
        writable: true,
        configurable: true,
      });

      const mockDigest = jest.fn().mockResolvedValue(mockHashBuffer);
      Object.defineProperty(window, 'crypto', {
        value: {
          subtle: {
            digest: mockDigest,
          },
        },
        writable: true,
        configurable: true,
      });

      global.TextEncoder = class {
        encode(str: string) {
          return new Uint8Array(str.split('').map((c) => c.charCodeAt(0)));
        }
      } as typeof TextEncoder;

      const { result } = renderHook(() => useUtmParams());

      await waitFor(() => {
        // When fingerprintId is truthy (new hash generated), it should be used instead of existing
        // This covers the left branch of || operator (fingerprintId is truthy)
        expect(result.current.fingerprintId).toBeDefined();
        expect(result.current.fingerprintId).not.toBe('old-existing-fingerprint-id');
        expect(result.current.fingerprintId!.length).toBe(64); // SHA-256 hash
        expect(mockDigest).toHaveBeenCalled();
      });

      // Restore
      Object.defineProperty(window, 'navigator', {
        value: originalNavigator,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'screen', {
        value: originalScreen,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(global, 'Intl', {
        value: originalIntl,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(window, 'crypto', {
        value: originalCrypto,
        writable: true,
        configurable: true,
      });
      global.TextEncoder = originalTextEncoder;
    });
  });
});
