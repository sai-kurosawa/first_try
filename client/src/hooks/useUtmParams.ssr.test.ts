/**
 * @jest-environment node
 */
import {
  useUtmParams,
  getFingerprintId,
  getStoredUtmParams,
  getOrCreateVisitSessionId,
} from './useUtmParams';
import * as React from 'react';
import * as Navigation from 'next/navigation';

jest.mock('react', () => ({
  useEffect: jest.fn(),
  useState: jest.fn((v) => [typeof v === 'function' ? v() : v, jest.fn()]),
  useMemo: jest.fn((f) => f()),
}));

jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(() => new URLSearchParams()),
  usePathname: jest.fn(() => '/'),
}));

describe('useUtmParams SSR', () => {
  it('should cover SSR branches', async () => {
    // In node environment, typeof window is 'undefined'
    expect(typeof window).toBe('undefined');

    // Test getFingerprintId
    const fpId = await getFingerprintId();
    expect(fpId).toBeUndefined();

    // Test getStoredUtmParams
    const stored = getStoredUtmParams();
    expect(stored).toEqual({});

    // Test getOrCreateVisitSessionId
    const sessionId = getOrCreateVisitSessionId();
    expect(sessionId).toBeUndefined();

    // Test useUtmParams effect branch
    const mockEffect = React.useEffect as jest.Mock;
    let effectHandler: () => void = () => {};
    mockEffect.mockImplementationOnce((f) => {
      effectHandler = f;
    });

    useUtmParams();

    // Manually trigger the effect handler
    expect(effectHandler).toBeDefined();
    const result = effectHandler();
    expect(result).toBeUndefined(); // Should return early due to typeof window === 'undefined'
  });
});
