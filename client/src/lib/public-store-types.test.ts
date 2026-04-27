/**
 * public-store-types.ts のテスト
 * 型定義のみのファイルなので、エクスポートが正しく行われていることを確認します。
 */

import type { PublicStore, PublicCourse } from './public-store-types';

describe('public-store-types', () => {
  it('should export PublicStore interface', () => {
    // 型定義が存在することを確認（コンパイル時にチェックされる）
    const store: PublicStore = {
      id: 'test-id',
      code: 'test-code',
      name: 'Test Store',
    };
    expect(store).toBeDefined();
  });

  it('should export PublicCourse interface', () => {
    // 型定義が存在することを確認（コンパイル時にチェックされる）
    const course: PublicCourse = {
      id: 'test-id',
      name: 'Test Course',
      description: 'Test Description',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
    };
    expect(course).toBeDefined();
  });

  it('should allow optional fields in PublicStore', () => {
    const store: PublicStore = {
      id: 'test-id',
      code: 'test-code',
      name: 'Test Store',
      email: 'test@example.com',
      hours: {},
      logo: 'logo.png',
      imageUrl: 'image.png',
      siteName: 'Site Name',
      description: 'Description',
      startTime: '09:00',
      endTime: '18:00',
      mainColor: '#000000',
      returnUrl: 'https://example.com',
      ga4MeasurementId: 'G-XXXXXXXXXX',
      gtmContainerId: 'GTM-XXXXXXX',
      metaPixelId: '123456789',
    };
    expect(store).toBeDefined();
  });

  it('should allow optional fields in PublicCourse', () => {
    const course: PublicCourse = {
      id: 'test-id',
      name: 'Test Course',
      description: 'Test Description',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      requirements: 'Requirements',
      itemsToBring: 'Items',
      notes: 'Notes',
      imageUrl: 'image.png',
      videoUrl: 'video.mp4',
    };
    expect(course).toBeDefined();
  });
});
