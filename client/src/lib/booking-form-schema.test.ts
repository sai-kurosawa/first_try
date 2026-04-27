import * as z from 'zod';
import {
  createBookingSchema,
  convertFormDataToSelectedOptions,
  getFieldDisplayValue,
  ReservationFormField,
  BookingFieldSettings,
} from './booking-form-schema';

describe('createBookingSchema', () => {
  it('should create base schema with required fields', () => {
    const schema = createBookingSchema();
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      notes: 'Test notes',
      optIn: true,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate customerName is required', () => {
    const schema = createBookingSchema();
    const invalidData = {
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should validate customerEmail format', () => {
    const schema = createBookingSchema();
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'invalid-email',
      customerPhone: '090-1234-5678',
      participantCount: 2,
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject when customerEmailConfirm does not match customerEmail', () => {
    const schema = createBookingSchema();
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'different@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const emailConfirmError = result.error.issues.find(
        (issue) => issue.path[0] === 'customerEmailConfirm',
      );
      expect(emailConfirmError?.message).toBe('メールアドレスが一致しません');
    }
  });

  it('should reject when customerEmailConfirm is missing', () => {
    const schema = createBookingSchema();
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should accept when customerEmailConfirm matches customerEmail', () => {
    const schema = createBookingSchema();
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should accept valid data without participantCount (optional)', () => {
    const schema = createBookingSchema(5);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.participantCount).toBeUndefined();
    }
  });

  it('should validate participantCount range when provided', () => {
    const schema = createBookingSchema(5);
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 10,
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should default participantCount to 1 when showParticipantCount is false', () => {
    const schema = createBookingSchema(5, undefined, undefined, {
      showParticipantCount: false,
    });
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.participantCount).toBe(1);
    }
  });

  it('should add dynamic text field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Test Field',
        type: 'text',
        required: true,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'Test Value',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should add dynamic email field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Email Field',
        type: 'email',
        required: true,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'test2@example.com',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should add dynamic number field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Number Field',
        type: 'number',
        required: true,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '123',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should add dynamic checkbox field with options (multi-select)', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Checkbox Field',
        type: 'checkbox',
        required: true,
        options: 'Option1,Option2,Option3',
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: ['Option1', 'Option2'],
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should add dynamic checkbox field without options (single choice)', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Checkbox Field',
        type: 'checkbox',
        required: true,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'true',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle optional dynamic fields', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Field',
        type: 'text',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: null,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle optional text field with empty string', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Text',
        type: 'text',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '', // covers line 25: val === ''
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBeUndefined();
    }
  });

  it('should handle optional tel field with empty string', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Tel',
        type: 'tel',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '', // covers line 25 (tel uses same code as text): val === ''
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBeUndefined();
    }
  });

  it('should add dynamic tel field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Tel Field',
        type: 'tel',
        required: true,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '090-1234-5678',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should add dynamic textarea field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Textarea Field',
        type: 'textarea',
        required: true,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'Long text content',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle optional textarea field with empty string', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Textarea',
        type: 'textarea',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '', // covers line 66: val === ''
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBeUndefined();
    }
  });

  it('should add optional textarea field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Textarea',
        type: 'textarea',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: null,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should add dynamic select field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Select Field',
        type: 'select',
        required: true,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'Option1',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle optional select field with empty string', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Select',
        type: 'select',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '', // covers line 76: val === ''
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBeUndefined();
    }
  });

  it('should add dynamic radio field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Radio Field',
        type: 'radio',
        required: true,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'Option1',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should add optional select field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Select',
        type: 'select',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: null,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should add optional radio field', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Radio',
        type: 'radio',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: null,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate optional email field format', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Email',
        type: 'email',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'invalid-email',
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should handle optional email field with undefined', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Email',
        type: 'email',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: undefined,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle optional number field with null', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Number',
        type: 'number',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: null,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle optional number field with empty string', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Number',
        type: 'number',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '', // z.coerce.number() may convert '' to 0, but z.literal('') might match first
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    // The actual behavior depends on union order - z.literal('') might match before z.coerce.number()
    // If z.literal('') matches, val === '' branch is covered
    // If z.coerce.number() matches, val is 0 and val === '' branch is not covered
  });

  it('should handle optional checkbox with options', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Checkbox',
        type: 'checkbox',
        required: false,
        options: 'Option1,Option2',
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: [],
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle optional checkbox with options and array value', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Checkbox',
        type: 'checkbox',
        required: false,
        options: 'Option1,Option2',
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: ['Option1'], // Array value
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      // Should remain as array
      const data = result.data as Record<string, unknown>;
      expect(Array.isArray(data.customField_0)).toBe(true);
      expect(data.customField_0).toEqual(['Option1']);
    }
  });

  it('should handle optional checkbox with options and null value', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Checkbox',
        type: 'checkbox',
        required: false,
        options: 'Option1,Option2',
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: null, // covers line 87, 96: val === null || val === undefined ? []
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      // Should be converted to empty array
      const data = result.data as Record<string, unknown>;
      expect(Array.isArray(data.customField_0)).toBe(true);
      expect(data.customField_0).toEqual([]);
    }
  });

  it('should handle required checkbox with options and string value', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Required Checkbox',
        type: 'checkbox',
        required: true,
        options: 'Option1,Option2',
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'Option1', // covers line 87: Array.isArray(val) ? val : [val]
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      // Should be converted to array
      const data = result.data as Record<string, unknown>;
      expect(Array.isArray(data.customField_0)).toBe(true);
      expect(data.customField_0).toEqual(['Option1']);
    }
  });

  it('should handle optional checkbox with options and string value', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Checkbox',
        type: 'checkbox',
        required: false,
        options: 'Option1,Option2',
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'Option1', // covers line 96: Array.isArray(val) ? val : [val]
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      // Should be converted to array
      const data = result.data as Record<string, unknown>;
      expect(Array.isArray(data.customField_0)).toBe(true);
      expect(data.customField_0).toEqual(['Option1']);
    }
  });

  it('should validate required checkbox with options (empty array)', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Required Checkbox',
        type: 'checkbox',
        required: true,
        options: 'Option1,Option2',
      },
    ];

    const schema = createBookingSchema(10, fields);
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: [],
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should validate required checkbox without options (undefined)', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Required Checkbox',
        type: 'checkbox',
        required: true,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: undefined,
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should handle default field type', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Unknown Field',
        type: 'unknown' as any,
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: null,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle checkbox with empty options string', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Checkbox Field',
        type: 'checkbox',
        required: false,
        options: '   ',
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'true',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should limit participantCount to 5 when availableSpots is greater than 5', () => {
    const schema = createBookingSchema(10, undefined, 10);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 5,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should limit participantCount to availableSpots when less than 5', () => {
    const schema = createBookingSchema(10, undefined, 3);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 3,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject participantCount exceeding availableSpots', () => {
    const schema = createBookingSchema(10, undefined, 3);
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 4,
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorMessage = result.error.issues[0]?.message || '';
      expect(errorMessage).toBe('人数は3人以下で入力してください');
    }
  });

  it('should reject participantCount when availableSpots is 0', () => {
    const schema = createBookingSchema(10, undefined, 0);
    // availableSpotsが0の場合、maxAllowedは1になるが、エラーメッセージは「現在満席のため予約できません」になる
    // しかし、participantCount: 1はmaxAllowed: 1以下なので、バリデーションは通る
    // 実際にはparticipantCount: 2以上を入力するとエラーになる
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorMessage = result.error.issues[0]?.message || '';
      expect(errorMessage).toBe('現在満席のため予約できません');
    }
  });

  it('should use maxParticipants when availableSpots is undefined', () => {
    const schema = createBookingSchema(3, undefined, undefined);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 3,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should limit to 5 even when maxParticipants is greater than 5', () => {
    const schema = createBookingSchema(10, undefined, undefined);
    const invalidData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 6,
    };

    const result = schema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorMessage = result.error.issues[0]?.message || '';
      expect(errorMessage).toBe('人数は5人以下で入力してください');
    }
  });

  describe('fieldSettings', () => {
    it('should make customerName optional when showName is false', () => {
      const settings: BookingFieldSettings = { showName: false };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should require customerNameKana when showNameKana is true', () => {
      const settings: BookingFieldSettings = { showNameKana: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should accept customerNameKana when showNameKana is true and value provided', () => {
      const settings: BookingFieldSettings = { showNameKana: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerNameKana: 'テスト ユーザー',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should require customerGender when showGender is true', () => {
      const settings: BookingFieldSettings = { showGender: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        const genderError = result.error.issues.find((issue) => issue.path[0] === 'customerGender');
        expect(genderError?.message).toBe('性別を選択してください');
      }
    });

    it('should reject invalid birth date like Feb 31', () => {
      const settings: BookingFieldSettings = { showBirthDate: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        customerBirthYear: 1990,
        customerBirthMonth: 2,
        customerBirthDay: 31,
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        const dayError = result.error.issues.find((issue) => issue.path[0] === 'customerBirthDay');
        expect(dayError?.message).toBe('正しい生年月日を入力してください');
      }
    });

    it('should reject future birth date', () => {
      const settings: BookingFieldSettings = { showBirthDate: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const futureYear = new Date().getFullYear() + 1;
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        customerBirthYear: futureYear,
        customerBirthMonth: 1,
        customerBirthDay: 1,
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        const dayError = result.error.issues.find((issue) => issue.path[0] === 'customerBirthDay');
        expect(dayError?.message).toBe('正しい生年月日を入力してください');
      }
    });

    it('should reject Apr 31 as invalid date', () => {
      const settings: BookingFieldSettings = { showBirthDate: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        customerBirthYear: 1990,
        customerBirthMonth: 4,
        customerBirthDay: 31,
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should accept Feb 29 on leap year', () => {
      const settings: BookingFieldSettings = { showBirthDate: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        customerBirthYear: 2000,
        customerBirthMonth: 2,
        customerBirthDay: 29,
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject Feb 29 on non-leap year', () => {
      const settings: BookingFieldSettings = { showBirthDate: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        customerBirthYear: 2001,
        customerBirthMonth: 2,
        customerBirthDay: 29,
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should require birthDate fields when showBirthDate is true', () => {
      const settings: BookingFieldSettings = { showBirthDate: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should accept valid birthDate when showBirthDate is true', () => {
      const settings: BookingFieldSettings = { showBirthDate: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        customerBirthYear: 1990,
        customerBirthMonth: 6,
        customerBirthDay: 15,
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should make customerPhone optional when showPhone is false', () => {
      const settings: BookingFieldSettings = { showPhone: false };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        participantCount: 1,
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should require referralSource when showReferralSource is true', () => {
      const settings: BookingFieldSettings = { showReferralSource: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        const error = result.error.issues.find((issue) => issue.path[0] === 'referralSource');
        expect(error?.message).toBe('「何を見てお申込されましたか？」を選択してください');
      }
    });

    it('should require referralSourceOther when referralSource is その他', () => {
      const settings: BookingFieldSettings = { showReferralSource: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        referralSource: 'その他',
        referralSourceOther: '',
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should accept referralSourceOther when referralSource is その他 and provided', () => {
      const settings: BookingFieldSettings = { showReferralSource: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        referralSource: 'その他',
        referralSourceOther: '友人の紹介',
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should require purpose when showPurpose is true', () => {
      const settings: BookingFieldSettings = { showPurpose: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        const error = result.error.issues.find((issue) => issue.path[0] === 'purpose');
        expect(error?.message).toBe('「目的・期待する効果」を選択してください');
      }
    });

    it('should require purposeOther when purpose is その他', () => {
      const settings: BookingFieldSettings = { showPurpose: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const invalidData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        purpose: 'その他',
        purposeOther: '',
      };

      const result = schema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should accept purposeOther when purpose is その他 and provided', () => {
      const settings: BookingFieldSettings = { showPurpose: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        purpose: 'その他',
        purposeOther: 'カスタム目的',
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should not require referralSourceOther when referralSource is not その他', () => {
      const settings: BookingFieldSettings = { showReferralSource: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        referralSource: 'Google検索',
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should not require purposeOther when purpose is not その他', () => {
      const settings: BookingFieldSettings = { showPurpose: true };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        purpose: 'ダイエット・減量',
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should make notes optional when showNotes is false', () => {
      const settings: BookingFieldSettings = { showNotes: false };
      const schema = createBookingSchema(10, undefined, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should work with fieldSettings and dynamic fields combined', () => {
      const settings: BookingFieldSettings = {
        showNameKana: true,
        showGender: true,
      };
      const fields: ReservationFormField[] = [{ label: 'Custom', type: 'text', required: true }];
      const schema = createBookingSchema(10, fields, undefined, settings);
      const validData = {
        customerName: '山田太郎',
        customerNameKana: 'テスト ユーザー',
        customerGender: '男性',
        customerEmail: 'test@example.com',
        customerEmailConfirm: 'test@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        customField_0: 'Value',
      };

      const result = schema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });
});

describe('convertFormDataToSelectedOptions', () => {
  it('should convert form data to selectedOptions', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Test Field',
        type: 'text',
        required: true,
      },
    ];

    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'Test Value',
    };

    const result = convertFormDataToSelectedOptions(formData, fields);
    expect(result).toEqual({
      'Test Field': 'Test Value',
    });
  });

  it('should handle checkbox with options (multi-select)', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Checkbox Field',
        type: 'checkbox',
        required: true,
        options: 'Option1,Option2',
      },
    ];

    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: ['Option1', 'Option2'],
    };

    const result = convertFormDataToSelectedOptions(formData, fields);
    expect(result).toEqual({
      'Checkbox Field': ['Option1', 'Option2'],
    });
  });

  it('should handle checkbox without options (single choice)', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Checkbox Field',
        type: 'checkbox',
        required: true,
      },
    ];

    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'true',
    };

    const result = convertFormDataToSelectedOptions(formData, fields);
    expect(result).toEqual({
      'Checkbox Field': true,
    });
  });

  it('should skip undefined, null, and empty values', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Test Field',
        type: 'text',
        required: false,
      },
    ];

    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: undefined,
    };

    const result = convertFormDataToSelectedOptions(formData, fields);
    expect(result).toEqual({});
  });

  it('should handle empty string values', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Test Field',
        type: 'text',
        required: false,
      },
    ];

    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '',
    };

    const result = convertFormDataToSelectedOptions(formData, fields);
    expect(result).toEqual({});
  });

  it('should handle checkbox with single value instead of array', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Checkbox Field',
        type: 'checkbox',
        required: true,
        options: 'Option1,Option2',
      },
    ];

    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'Option1',
    };

    const result = convertFormDataToSelectedOptions(formData, fields);
    expect(result).toEqual({
      'Checkbox Field': ['Option1'],
    });
  });

  it('should handle checkbox without options with boolean true value', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Checkbox Field',
        type: 'checkbox',
        required: false,
      },
    ];

    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: true, // boolean true - covers line 179: value === true
    };

    const result = convertFormDataToSelectedOptions(formData, fields);
    expect(result).toEqual({
      'Checkbox Field': true,
    });
  });

  it('should handle checkbox without options with string true value', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Checkbox Field',
        type: 'checkbox',
        required: false,
      },
    ];

    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'true', // string 'true'
    };

    const result = convertFormDataToSelectedOptions(formData, fields);
    expect(result).toEqual({
      'Checkbox Field': true,
    });
  });

  it('should handle checkbox without options with false value', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Checkbox Field',
        type: 'checkbox',
        required: false,
      },
    ];

    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: false,
    };

    const result = convertFormDataToSelectedOptions(formData, fields);
    expect(result).toEqual({
      'Checkbox Field': false,
    });
  });

  it('should return empty object when no fields provided', () => {
    const formData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
    };

    const result = convertFormDataToSelectedOptions(formData);
    expect(result).toEqual({});
  });
});

describe('getFieldDisplayValue', () => {
  it('should return string value for text field', () => {
    const field: ReservationFormField = {
      label: 'Test Field',
      type: 'text',
    };

    expect(getFieldDisplayValue(field, 'Test Value')).toBe('Test Value');
  });

  it('should return "-" for empty value', () => {
    const field: ReservationFormField = {
      label: 'Test Field',
      type: 'text',
    };

    expect(getFieldDisplayValue(field, null)).toBe('-');
    expect(getFieldDisplayValue(field, undefined)).toBe('-');
    expect(getFieldDisplayValue(field, '')).toBe('-');
  });

  it('should handle checkbox with options (multi-select)', () => {
    const field: ReservationFormField = {
      label: 'Checkbox Field',
      type: 'checkbox',
      options: 'Option1,Option2',
    };

    expect(getFieldDisplayValue(field, ['Option1', 'Option2'])).toBe('Option1, Option2');
    expect(getFieldDisplayValue(field, [])).toBe('-');
  });

  it('should handle checkbox without options (single choice)', () => {
    const field: ReservationFormField = {
      label: 'Checkbox Field',
      type: 'checkbox',
    };

    expect(getFieldDisplayValue(field, true)).toBe('利用する');
    expect(getFieldDisplayValue(field, 'true')).toBe('利用する');
    expect(getFieldDisplayValue(field, false)).toBe('利用しない');
    expect(getFieldDisplayValue(field, 'false')).toBe('利用しない');
  });

  it('should convert number to string', () => {
    const field: ReservationFormField = {
      label: 'Number Field',
      type: 'number',
    };

    expect(getFieldDisplayValue(field, 123)).toBe('123');
  });

  it('should handle checkbox with single value instead of array', () => {
    const field: ReservationFormField = {
      label: 'Checkbox Field',
      type: 'checkbox',
      options: 'Option1,Option2',
    };

    expect(getFieldDisplayValue(field, 'Option1')).toBe('Option1');
  });

  it('should handle checkbox with options and truthy non-array value', () => {
    const field: ReservationFormField = {
      label: 'Checkbox Field',
      type: 'checkbox',
      options: 'Option1,Option2',
    };

    // value is truthy but not an array - should convert to array
    expect(getFieldDisplayValue(field, 'Option1')).toBe('Option1');
    expect(getFieldDisplayValue(field, 123)).toBe('123');
  });

  it('should handle checkbox with options and falsy value', () => {
    const field: ReservationFormField = {
      label: 'Checkbox Field',
      type: 'checkbox',
      options: 'Option1,Option2',
    };

    expect(getFieldDisplayValue(field, null)).toBe('-');
    expect(getFieldDisplayValue(field, false)).toBe('-');
    expect(getFieldDisplayValue(field, '')).toBe('-');
  });

  it('should handle checkbox with options and truthy non-array value (converts to array)', () => {
    const field: ReservationFormField = {
      label: 'Checkbox Field',
      type: 'checkbox',
      options: 'Option1,Option2',
    };

    // value is truthy but not an array - should convert to [value]
    // This covers line 197: value ? [value] : []
    expect(getFieldDisplayValue(field, 'Option1')).toBe('Option1');
    expect(getFieldDisplayValue(field, 123)).toBe('123');
    expect(getFieldDisplayValue(field, true)).toBe('true');
  });

  it('should handle default field type in schema', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Unknown Field',
        type: 'unknown' as any,
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: 'some value',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle default field type with null value', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Unknown Field',
        type: 'unknown' as any,
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: null,
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle default field type with empty string', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Unknown Field',
        type: 'unknown' as any,
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '',
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle optional checkbox without options with empty string', () => {
    const fields: ReservationFormField[] = [
      {
        label: 'Optional Checkbox',
        type: 'checkbox',
        required: false,
      },
    ];

    const schema = createBookingSchema(10, fields);
    const validData = {
      customerName: '山田太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-1234-5678',
      participantCount: 2,
      customField_0: '', // covers line 111: val === ''
    };

    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBeUndefined();
    }
  });

  // Additional tests to cover all transform branches
  it('should transform optional text field with valid string value (non-empty)', () => {
    const fields: ReservationFormField[] = [{ label: 'Text', type: 'text', required: false }];

    const schema = createBookingSchema(10, fields);
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: 'hello', // non-empty string covers the else branch in transform
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBe('hello');
    }
  });

  it('should transform optional number field with valid number (non-empty)', () => {
    const fields: ReservationFormField[] = [{ label: 'Number', type: 'number', required: false }];

    const schema = createBookingSchema(10, fields);
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: 42, // non-empty number covers the else branch in transform
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBe(42);
    }
  });

  it('should transform optional textarea field with valid string value (non-empty)', () => {
    const fields: ReservationFormField[] = [
      { label: 'Textarea', type: 'textarea', required: false },
    ];

    const schema = createBookingSchema(10, fields);
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: 'Long text', // non-empty string covers the else branch in transform
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBe('Long text');
    }
  });

  it('should transform optional select field with valid string value (non-empty)', () => {
    const fields: ReservationFormField[] = [{ label: 'Select', type: 'select', required: false }];

    const schema = createBookingSchema(10, fields);
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: 'Option1', // non-empty string covers the else branch in transform
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBe('Option1');
    }
  });

  it('should transform required checkbox with options and null value to empty array', () => {
    const fields: ReservationFormField[] = [
      { label: 'Checkbox', type: 'checkbox', required: true, options: 'A,B' },
    ];

    const schema = createBookingSchema(10, fields);
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: null, // null covers line 87: val === null
    });

    // Should fail because required checkbox needs at least one selection
    expect(result.success).toBe(false);
  });

  it('should transform required checkbox with options and undefined value to empty array', () => {
    const fields: ReservationFormField[] = [
      { label: 'Checkbox', type: 'checkbox', required: true, options: 'A,B' },
    ];

    const schema = createBookingSchema(10, fields);
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: undefined, // undefined covers line 87: val === undefined
    });

    // Should fail because required checkbox needs at least one selection
    expect(result.success).toBe(false);
  });

  it('should transform optional radio field with empty string', () => {
    const fields: ReservationFormField[] = [{ label: 'Radio', type: 'radio', required: false }];

    const schema = createBookingSchema(10, fields);
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: '', // empty string covers line 76: val === ''
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBeUndefined();
    }
  });

  it('should transform optional email field with empty string', () => {
    const fields: ReservationFormField[] = [{ label: 'Email', type: 'email', required: false }];

    const schema = createBookingSchema(10, fields);
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: '', // empty string
    });

    expect(result.success).toBe(true);
  });

  // Test to specifically cover line 56: number transform with empty string
  // Note: z.coerce.number() converts '' to NaN, then the transform runs
  // But since z.literal('') is in the union, it may match first depending on Zod's evaluation
  it('should handle optional number field when value is empty string literal', () => {
    const fields: ReservationFormField[] = [{ label: 'Number', type: 'number', required: false }];

    const schema = createBookingSchema(10, fields);
    // Empty string handling in z.union depends on evaluation order
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: '', // empty string
    });

    expect(result.success).toBe(true);
    // z.coerce.number() converts '' to 0 (not NaN), so transform returns Number(0) = 0
    // The actual behavior depends on Zod's union evaluation
  });

  it('should transform optional number field when value is undefined', () => {
    const fields: ReservationFormField[] = [{ label: 'Number', type: 'number', required: false }];

    const schema = createBookingSchema(10, fields);
    const result = schema.safeParse({
      customerName: '太郎',
      customerEmail: 'test@example.com',
      customerEmailConfirm: 'test@example.com',
      customerPhone: '090-0000-0000',
      participantCount: 1,
      customField_0: undefined, // undefined to cover val === undefined branch
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).customField_0).toBeUndefined();
    }
  });
});
