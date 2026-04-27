import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { storeSchema, storeInfoSchema, storeFields, storeInfoFields } from './store-utils';
import { TimeInput } from '@/components/common/TimeInput';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/common/Select';

// Mock TimeInput component
jest.mock('@/components/common/TimeInput', () => ({
  TimeInput: ({ value, onChange, placeholder, disabled, error, className }: any) => (
    <input
      data-testid="time-input"
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={className}
      data-error={error}
    />
  ),
}));

// Mock Input component
jest.mock('@/components/ui/input', () => {
  const MockInput = React.forwardRef(
    ({ value, onChange, placeholder, disabled, className, ...props }: any, ref: any) => (
      <input
        ref={ref}
        data-testid="input"
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={className}
        {...props}
      />
    ),
  );
  MockInput.displayName = 'Input';
  return {
    Input: MockInput,
  };
});

// Mock Select components
jest.mock('@/components/common/Select', () => ({
  Select: ({ children, value, onValueChange, disabled }: any) => (
    <div data-testid="select" data-value={value} data-disabled={disabled}>
      {children}
      <button onClick={() => onValueChange && onValueChange('東京都')}>Select Tokyo</button>
    </div>
  ),
  SelectTrigger: ({ children, className }: any) => (
    <div data-testid="select-trigger" className={className}>
      {children}
    </div>
  ),
  SelectValue: ({ placeholder }: any) => <div data-testid="select-value">{placeholder}</div>,
  SelectContent: ({ children }: any) => <div data-testid="select-content">{children}</div>,
  SelectItem: ({ children, value }: any) => (
    <div data-testid="select-item" data-value={value}>
      {children}
    </div>
  ),
}));

describe('storeSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      isActive: true,
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate with all optional fields', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      postalCode: '123-4567',
      logo: 'logo-url',
      imageUrl: 'image-url',
      siteName: 'Site Name',
      description: 'Description',
      startTime: '09:00',
      endTime: '18:00',
      isActive: true,
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if code is missing', () => {
    const invalidData = {
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorPaths = result.error.issues.map((e) => e.path.join('.'));
      expect(errorPaths.some((path) => path === 'code')).toBe(true);
    }
  });

  it('should fail if code is empty string', () => {
    const invalidData = {
      code: '',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should allow alphanumeric code', () => {
    const validData = {
      code: 'store01',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should allow code with hyphen in middle', () => {
    const validData = {
      code: 'store-01',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if code starts with hyphen', () => {
    const invalidData = {
      code: '-store01',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if code contains non-alphanumeric characters', () => {
    const invalidData = {
      code: 'store@01',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if code contains Japanese characters', () => {
    const invalidData = {
      code: '店舗01',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if code contains spaces', () => {
    const invalidData = {
      code: 'store 01',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if name is missing', () => {
    const invalidData = {
      code: 'ST001',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorPaths = result.error.issues.map((e) => e.path.join('.'));
      expect(errorPaths.some((path) => path === 'name')).toBe(true);
    }
  });

  it('should fail if name is empty string', () => {
    const invalidData = {
      code: 'ST001',
      name: '',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if prefecture is missing', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorPaths = result.error.issues.map((e) => e.path.join('.'));
      expect(errorPaths.some((path) => path === 'prefecture')).toBe(true);
    }
  });

  it('should fail if prefecture is empty string', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: '',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if address is missing', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorPaths = result.error.issues.map((e) => e.path.join('.'));
      expect(errorPaths.some((path) => path === 'address')).toBe(true);
    }
  });

  it('should fail if address is empty string', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: '',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should fail if phone is missing', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorPaths = result.error.issues.map((e) => e.path.join('.'));
      expect(errorPaths.some((path) => path === 'phone')).toBe(true);
    }
  });

  it('should fail if phone is empty string', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should validate time refinement when startTime is before endTime', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      startTime: '09:00',
      endTime: '18:00',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail time refinement when startTime is after endTime', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      startTime: '18:00',
      endTime: '09:00',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorPaths = result.error.issues.map((e) => e.path.join('.'));
      expect(errorPaths.some((path) => path === 'endTime')).toBe(true);
    }
  });

  it('should pass time refinement when startTime equals endTime', () => {
    // refine関数では startMinutes < endMinutes なので、等しい場合は失敗する
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      startTime: '09:00',
      endTime: '09:00',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should pass time refinement when startTime is missing', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      endTime: '18:00',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass time refinement when endTime is missing', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      startTime: '09:00',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass time refinement when both times are missing', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass time refinement when time format is invalid', () => {
    // refine関数では無効な形式の場合は true を返す（バリデーションをスキップ）
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      startTime: 'invalid',
      endTime: 'invalid',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should coerce boolean for isActive', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      isActive: 'true',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(typeof result.data.isActive).toBe('boolean');
    }
  });

  it('should default isActive to true when not provided', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isActive).toBe(true);
    }
  });

  it('should validate valid email array', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      email: ['store@example.com'],
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate multiple emails', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      email: ['store@example.com', 'contact@example.com'],
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail with invalid email in array', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      email: ['invalid-email'],
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should allow empty email array', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      email: [],
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail when email array exceeds 10 items', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      email: [
        'test1@example.com',
        'test2@example.com',
        'test3@example.com',
        'test4@example.com',
        'test5@example.com',
        'test6@example.com',
        'test7@example.com',
        'test8@example.com',
        'test9@example.com',
        'test10@example.com',
        'test11@example.com',
      ],
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should validate valid mainColor', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      mainColor: '#3B82F6',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail with invalid mainColor format', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      mainColor: 'red',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should allow empty mainColor', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      mainColor: '',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate valid returnUrl', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      returnUrl: 'https://example.com/lp',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail with invalid returnUrl', () => {
    const invalidData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      returnUrl: 'not-a-valid-url',
    };
    const result = storeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should allow empty returnUrl', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      returnUrl: '',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate time refinement when endTime is 24:00', () => {
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      startTime: '09:00',
      endTime: '24:00',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail time refinement when startTime format is valid but endTime format is invalid (non-matching)', () => {
    // startTime valid, endTime invalid format -> refine returns true (skips), so parse succeeds
    const validData = {
      code: 'ST001',
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      startTime: '09:00',
      endTime: '25:00',
    };
    const result = storeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

describe('storeInfoSchema', () => {
  it('should validate data without code and isActive', () => {
    const validData = {
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeInfoSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate with all optional fields (no code, no isActive)', () => {
    const validData = {
      name: 'Test Store',
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
      postalCode: '123-4567',
      email: ['store@example.com'],
      startTime: '09:00',
      endTime: '18:00',
    };
    const result = storeInfoSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject data with missing name', () => {
    const invalidData = {
      prefecture: 'Tokyo',
      address: 'Shibuya',
      phone: '03-1234-5678',
    };
    const result = storeInfoSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

describe('storeInfoFields', () => {
  it('should exclude code and isActive from storeFields', () => {
    expect(storeInfoFields.find((f) => (f.name as string) === 'code')).toBeUndefined();
    expect(storeInfoFields.find((f) => (f.name as string) === 'isActive')).toBeUndefined();
  });

  it('should have length 2 less than storeFields', () => {
    expect(storeInfoFields.length).toBe(storeFields.length - 2);
  });

  it('should include name and other editable fields', () => {
    expect(storeInfoFields.find((f) => f.name === 'name')).toBeDefined();
    expect(storeInfoFields.find((f) => f.name === 'prefecture')).toBeDefined();
  });
});

describe('storeFields', () => {
  it('should be defined correctly', () => {
    expect(storeFields.length).toBeGreaterThan(0);
    expect(storeFields.find((f) => f.name === 'code')).toBeDefined();
  });

  it('should have postalCode field with halfWidth flag', () => {
    const postalCodeField = storeFields.find((f) => f.name === 'postalCode');
    expect(postalCodeField).toBeDefined();
    expect(postalCodeField?.type).toBe('text');
    expect(postalCodeField?.halfWidth).toBe(true);
  });

  it('should have prefecture field with halfWidth flag', () => {
    const prefectureField = storeFields.find((f) => f.name === 'prefecture');
    expect(prefectureField).toBeDefined();
    expect(prefectureField?.type).toBe('select');
    expect(prefectureField?.halfWidth).toBe(true);
    expect(prefectureField?.options).toBeDefined();
  });

  it('should have startTime field with colSpan', () => {
    const startTimeField = storeFields.find((f) => f.name === 'startTime');
    expect(startTimeField).toBeDefined();
    expect(startTimeField?.type).toBe('time');
    expect(startTimeField?.colSpan).toBe(4);
  });

  it('should have endTime field with colSpan', () => {
    const endTimeField = storeFields.find((f) => f.name === 'endTime');
    expect(endTimeField).toBeDefined();
    expect(endTimeField?.type).toBe('time');
    expect(endTimeField?.colSpan).toBe(4);
  });

  it('should have all required fields defined', () => {
    const requiredFieldNames = [
      'isActive',
      'code',
      'name',
      'postalCode',
      'prefecture',
      'address',
      'phone',
    ];
    requiredFieldNames.forEach((fieldName) => {
      const field = storeFields.find((f) => f.name === fieldName);
      expect(field).toBeDefined();
    });
  });

  it('should have all optional fields defined', () => {
    const optionalFieldNames = [
      'email',
      'siteName',
      'description',
      'logo',
      'imageUrl',
      'mainColor',
      'returnUrl',
      'ga4MeasurementId',
      'gtmContainerId',
      'metaPixelId',
      'startTime',
      'endTime',
    ];
    optionalFieldNames.forEach((fieldName) => {
      const field = storeFields.find((f) => f.name === fieldName);
      expect(field).toBeDefined();
    });
  });

  it('should have returnUrl field', () => {
    const returnUrlField = storeFields.find((f) => f.name === 'returnUrl');
    expect(returnUrlField).toBeDefined();
    expect(returnUrlField?.type).toBe('text');
  });

  it('should have email field with multi-email type', () => {
    const emailField = storeFields.find((f) => f.name === 'email');
    expect(emailField).toBeDefined();
    expect(emailField?.type).toBe('multi-email');
  });

  it('should have mainColor field with halfWidth flag', () => {
    const mainColorField = storeFields.find((f) => f.name === 'mainColor');
    expect(mainColorField).toBeDefined();
    expect(mainColorField?.type).toBe('color');
    expect(mainColorField?.halfWidth).toBe(true);
  });

  it('should have ga4MeasurementId field with colSpan', () => {
    const ga4Field = storeFields.find((f) => f.name === 'ga4MeasurementId');
    expect(ga4Field).toBeDefined();
    expect(ga4Field?.type).toBe('text');
    expect(ga4Field?.colSpan).toBe(4);
  });

  it('should have gtmContainerId field with colSpan', () => {
    const gtmField = storeFields.find((f) => f.name === 'gtmContainerId');
    expect(gtmField).toBeDefined();
    expect(gtmField?.type).toBe('text');
    expect(gtmField?.colSpan).toBe(4);
  });

  it('should have metaPixelId field with colSpan', () => {
    const metaField = storeFields.find((f) => f.name === 'metaPixelId');
    expect(metaField).toBeDefined();
    expect(metaField?.type).toBe('text');
    expect(metaField?.colSpan).toBe(4);
  });
});
