import { resolveImageUrl } from './image-utils';

describe('resolveImageUrl', () => {
  const originalEnv = process.env.NEXT_PUBLIC_API_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3001';
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_API_URL = originalEnv;
  });

  it('should return undefined for null input', () => {
    expect(resolveImageUrl(null)).toBeUndefined();
  });

  it('should return undefined for undefined input', () => {
    expect(resolveImageUrl(undefined)).toBeUndefined();
  });

  it('should return undefined for empty string', () => {
    expect(resolveImageUrl('')).toBeUndefined();
  });

  it('should return absolute URL as-is for http://', () => {
    const url = 'http://example.com/image.jpg';
    expect(resolveImageUrl(url)).toBe(url);
  });

  it('should return absolute URL as-is for https://', () => {
    const url = 'https://example.com/image.jpg';
    expect(resolveImageUrl(url)).toBe(url);
  });

  it('should prepend API base URL for relative path starting with /', () => {
    const url = '/images/store.jpg';
    const result = resolveImageUrl(url);
    expect(result).toBe('http://localhost:3001/images/store.jpg');
  });

  it('should use default API URL when NEXT_PUBLIC_API_URL is not set', () => {
    delete process.env.NEXT_PUBLIC_API_URL;
    const url = '/images/store.jpg';
    const result = resolveImageUrl(url);
    expect(result).toBe('http://localhost:3001/images/store.jpg');
  });

  it('should return as-is for relative path not starting with /', () => {
    const url = 'images/store.jpg';
    const result = resolveImageUrl(url);
    expect(result).toBe('images/store.jpg');
  });

  it('should handle custom API URL', () => {
    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com';
    const url = '/images/store.jpg';
    const result = resolveImageUrl(url);
    expect(result).toBe('https://api.example.com/images/store.jpg');
  });
});
