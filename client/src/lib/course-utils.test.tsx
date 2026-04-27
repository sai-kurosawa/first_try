import React from 'react';
import { render } from '@testing-library/react';
import {
  courseCreateSchema,
  courseUpdateSchema,
  courseCreateFields,
  courseUpdateFields,
  courseFields,
} from './course-utils';

// ReservationFormFieldsEditorをモック
const mockReservationFormFieldsEditor = jest.fn();
jest.mock('@/components/courses/ReservationFormFieldsEditor', () => ({
  ReservationFormFieldsEditor: (props: any) => {
    // モック関数にpropsを保存
    mockReservationFormFieldsEditor(props);
    // onChangeを直接呼び出せるようにボタンを追加
    return (
      <div data-testid="reservation-form-fields-editor">
        <button
          onClick={() => {
            if (props.onChange) {
              props.onChange([{ label: 'テスト', type: 'text', required: false }]);
            }
          }}
          data-testid="trigger-onchange"
        >
          Trigger onChange
        </button>
      </div>
    );
  },
}));

// SchedulesFormEditorをモック
const mockSchedulesFormEditor = jest.fn();
jest.mock('@/components/courses/SchedulesFormEditor', () => ({
  SchedulesFormEditor: (props: any) => {
    // モック関数にpropsを保存
    mockSchedulesFormEditor(props);
    // onChangeを直接呼び出せるようにボタンを追加
    return (
      <div data-testid="schedules-form-editor">
        <button
          onClick={() => {
            if (props.onChange) {
              props.onChange([{ startTime: '10:00', endTime: '11:00' }]);
            }
          }}
          data-testid="trigger-schedules-onchange"
        >
          Trigger onChange
        </button>
      </div>
    );
  },
}));

describe('courseCreateSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      name: 'ヨガクラス',
      description: 'リラックスできるヨガクラスです',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      isActive: true,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if name is empty', () => {
    const invalidData = {
      name: '',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('メニュー名は必須です');
    }
  });

  it('should fail if description is empty', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('説明は必須です');
    }
  });

  it('should allow categoryId to be empty or undefined', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should allow storeId to be optional for create', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should allow storeId to be empty string for create', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: '',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if capacity is less than 1', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 0,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('定員は1以上で入力してください');
    }
  });

  it('should fail if duration is negative', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: -1,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const durationIssue = result.error.issues.find((i) => i.path.includes('duration'));
      expect(durationIssue?.message).toBe('所要時間は0以上で入力してください');
    }
  });

  it('should accept duration 0', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 0,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.duration).toBe(0);
  });

  it('should fail if duration is not a multiple of 15', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 37,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      const durationIssue = result.error.issues.find((i) => i.path.includes('duration'));
      expect(durationIssue?.message).toBe('所要時間は15分間隔で入力してください');
    }
  });

  it('should fail if basePrice is negative', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: -1,
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('料金は0以上で入力してください');
    }
  });

  it('should accept optional fields', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      requirements: '参加条件',
      itemsToBring: '持ち物',
      notes: '補足',
      imageUrl: 'https://example.com/image.jpg',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      validStartAt: new Date('2024-01-01'),
      validEndAt: new Date('2024-12-31'),
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should default isActive to true', () => {
    const data = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(data);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isActive).toBe(true);
    }
  });

  it('should validate validStartAt is before validEndAt', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: new Date('2024-12-31'),
      validEndAt: new Date('2024-01-01'),
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        '公開開始日は公開終了日より前である必要があります',
      );
      expect(result.error.issues[0].path).toEqual(['validEndAt']);
    }
  });

  it('should pass validation when validStartAt is before validEndAt', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: new Date('2024-01-01'),
      validEndAt: new Date('2024-12-31'),
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when only validStartAt is provided', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: new Date('2024-01-01'),
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when only validEndAt is provided', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validEndAt: new Date('2024-12-31'),
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when reservationFormFields is empty array', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reservationFormFields: [],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when reservationFormFields is undefined', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when reservationFormFields is valid array', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reservationFormFields: [{ label: '緊急連絡先', type: 'tel' as const, required: true }],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail validation when reservationFormFields has empty label', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reservationFormFields: [{ label: '', type: 'text' as const, required: false }],
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('ラベルは必須です');
      expect(result.error.issues[0].path).toEqual(['reservationFormFields', 0, 'label']);
    }
  });

  it('should pass validation when reservationFormFields has options for select type', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reservationFormFields: [
        {
          label: '経験レベル',
          type: 'select' as const,
          required: false,
          options: '初心者,中級者,上級者',
        },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when reservationFormFields has all field types', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reservationFormFields: [
        { label: 'テキスト', type: 'text' as const, required: false },
        { label: 'メール', type: 'email' as const, required: true },
        { label: '電話', type: 'tel' as const, required: false },
        { label: '数値', type: 'number' as const, required: false },
        { label: 'テキストエリア', type: 'textarea' as const, required: false },
        { label: 'セレクト', type: 'select' as const, required: false, options: 'A,B,C' },
        { label: 'チェックボックス', type: 'checkbox' as const, required: false, options: 'X,Y' },
        { label: 'ラジオ', type: 'radio' as const, required: false, options: '1,2,3' },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail validation when reservationFormFields has invalid type', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reservationFormFields: [{ label: 'テスト', type: 'invalid' as any, required: false }],
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should pass validation when reservationFormFields is undefined', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when reminderMailTemplates is valid array', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reminderMailTemplates: [
        { mailTemplateId: 'template-1', hoursBefore: 3 },
        { mailTemplateId: 'template-2', hoursBefore: 1 },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail validation when reminderMailTemplates has empty mailTemplateId', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reminderMailTemplates: [{ mailTemplateId: '', hoursBefore: 3 }],
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('メールテンプレートIDは必須です');
    }
  });

  it('should fail validation when reminderMailTemplates has negative hoursBefore value', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reminderMailTemplates: [{ mailTemplateId: 'template-1', hoursBefore: -1 }],
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('送信時間は0以上で入力してください');
    }
  });

  it('should pass validation when reminderMailTemplates is empty array', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reminderMailTemplates: [],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when reminderMailTemplates is undefined', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when schedules is valid array', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      schedules: [
        { startTime: '10:00', endTime: '11:00' },
        {
          startTime: '14:00',
          endTime: '15:00',
          capacity: 15,
          recurrencePattern: 'weekly',
          recurrenceStartAt: '2024-01-01',
          recurrenceEndAt: '2024-12-31',
          recurrenceCount: 10,
          exceptionDates: '2024-01-15,2024-02-15',
        },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail validation when schedules has invalid startTime format', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      schedules: [{ startTime: '25:00', endTime: '11:00' }],
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('開始時刻はHH:mm形式で入力してください');
    }
  });

  it('should fail validation when schedules has invalid endTime format', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      schedules: [{ startTime: '10:00', endTime: '60:00' }],
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('終了時刻はHH:mm形式で入力してください');
    }
  });

  it('should pass validation when schedules has optional fields', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      schedules: [
        {
          id: 'schedule-1',
          startTime: '10:00',
          endTime: '11:00',
          recurrencePattern: 'daily',
          recurrenceStartAt: '2024-01-01',
          recurrenceEndAt: '2024-12-31',
          recurrenceCount: 5,
          exceptionDates: '2024-01-15',
        },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when schedules is empty array', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      schedules: [],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when schedules is undefined', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation with confirmationMailTemplateId', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      confirmationMailTemplateId: 'template-1',
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation with cancelMailTemplateId', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      cancelMailTemplateId: 'template-1',
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation with isCancellable', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      isCancellable: true,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isCancellable).toBe(true);
    }
  });

  it('should default isCancellable to false', () => {
    const data = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseCreateSchema.safeParse(data);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isCancellable).toBe(false);
    }
  });

  it('should pass validation with cancelHours', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      cancelHours: 24,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail validation when cancelHours is negative', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      cancelHours: -1,
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('>=0');
    }
  });

  it('should pass validation with acceptStartDays', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      acceptStartDays: 7,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail validation when acceptStartDays is negative', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      acceptStartDays: -1,
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('>=0');
    }
  });

  it('should pass validation with acceptHours', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      acceptHours: 2,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail validation when acceptHours is negative', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      acceptHours: -1,
    };
    const result = courseCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('>=0');
    }
  });
});

describe('courseUpdateSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      name: 'ヨガクラス',
      description: 'リラックスできるヨガクラスです',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      isActive: false,
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should have same validation rules as create schema', () => {
    const invalidData = {
      name: '',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should validate reservationFormFields in update schema', () => {
    const validData = {
      name: 'ヨガクラス',
      description: 'リラックスできるヨガクラスです',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      isActive: false,
      reservationFormFields: [{ label: '緊急連絡先', type: 'tel' as const, required: true }],
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should require storeId in update schema', () => {
    const invalidData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseUpdateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      // storeIdがundefinedの場合、zodは"Invalid input"エラーを返す
      const storeIdError = result.error.issues.find(
        (issue) => issue.path.includes('storeId') || issue.message.includes('storeId'),
      );
      expect(storeIdError).toBeDefined();
    }
  });

  it('should validate reminderMailTemplates in update schema', () => {
    const validData = {
      name: 'ヨガクラス',
      description: 'リラックスできるヨガクラスです',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      isActive: false,
      reminderMailTemplates: [{ mailTemplateId: 'template-1', hoursBefore: 3 }],
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate schedules in update schema', () => {
    const validData = {
      name: 'ヨガクラス',
      description: 'リラックスできるヨガクラスです',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      isActive: false,
      schedules: [{ startTime: '10:00', endTime: '11:00' }],
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

describe('courseCreateFields', () => {
  it('should be defined correctly', () => {
    expect(courseCreateFields.length).toBeGreaterThan(0);
    expect(courseCreateFields.find((f) => f.name === 'name')).toBeDefined();
    expect(courseCreateFields.find((f) => f.name === 'description')).toBeDefined();
    expect(courseCreateFields.find((f) => f.name === 'storeId')).toBeDefined();
    expect(courseCreateFields.find((f) => f.name === 'isActive')).toBeDefined();
    // categoryIdフィールドは削除された（カテゴリは任意になった）
    expect(courseCreateFields.find((f) => f.name === 'categoryId')).toBeUndefined();
  });
});

describe('courseUpdateFields', () => {
  it('should be defined correctly', () => {
    expect(courseUpdateFields.length).toBeGreaterThan(0);
    expect(courseUpdateFields.find((f) => f.name === 'name')).toBeDefined();
    expect(courseUpdateFields.find((f) => f.name === 'isActive')).toBeDefined();
  });
});

describe('courseFields', () => {
  it('should be the base fields used by create and update', () => {
    expect(courseFields).toBe(courseCreateFields);
    expect(courseFields).toBe(courseUpdateFields);
  });

  it('should contain all required fields', () => {
    const fieldNames = courseFields.map((f) => f.name);
    expect(fieldNames).toContain('name');
    expect(fieldNames).toContain('description');
    // categoryIdフィールドは削除された（カテゴリは任意になった）
    expect(fieldNames).not.toContain('categoryId');
    expect(fieldNames).toContain('storeId');
    expect(fieldNames).toContain('capacity');
    expect(fieldNames).toContain('duration');
    expect(fieldNames).toContain('basePrice');
    expect(fieldNames).toContain('requirements');
    expect(fieldNames).toContain('itemsToBring');
    expect(fieldNames).toContain('notes');
    expect(fieldNames).toContain('imageUrl');
    expect(fieldNames).toContain('videoUrl');
    expect(fieldNames).toContain('validStartAt');
    expect(fieldNames).toContain('validEndAt');
    expect(fieldNames).toContain('isActive');
    expect(fieldNames).toContain('reservationFormFields');
  });

  it('should have reservationFormFields field with correct configuration', () => {
    const reservationFormFieldsField = courseFields.find((f) => f.name === 'reservationFormFields');
    expect(reservationFormFieldsField).toBeDefined();
    expect(reservationFormFieldsField?.label).toBe('予約時追加入力項目');
    expect(reservationFormFieldsField?.render).toBeDefined();

    // render関数が正しく動作することを確認
    if (reservationFormFieldsField?.render) {
      const mockField = {
        value: [],
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'reservationFormFields',
        ref: jest.fn(),
      };
      const result = reservationFormFieldsField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      expect(result).toBeDefined();
    }
  });

  it('should handle reservationFormFields with null value in render', () => {
    const reservationFormFieldsField = courseFields.find((f) => f.name === 'reservationFormFields');
    if (reservationFormFieldsField?.render) {
      const mockField = {
        value: null,
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'reservationFormFields',
        ref: jest.fn(),
      };
      const result = reservationFormFieldsField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      expect(result).toBeDefined();
    }
  });

  it('should handle reservationFormFields with undefined value in render', () => {
    const reservationFormFieldsField = courseFields.find((f) => f.name === 'reservationFormFields');
    if (reservationFormFieldsField?.render) {
      const mockField = {
        value: undefined,
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'reservationFormFields',
        ref: jest.fn(),
      };
      const result = reservationFormFieldsField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      expect(result).toBeDefined();
    }
  });

  it('should call onChange when reservationFormFields editor changes value', () => {
    mockReservationFormFieldsEditor.mockClear();

    const reservationFormFieldsField = courseFields.find((f) => f.name === 'reservationFormFields');
    if (reservationFormFieldsField?.render) {
      const fieldOnChange = jest.fn();
      const mockField = {
        value: [],
        onChange: fieldOnChange,
        onBlur: jest.fn(),
        name: 'reservationFormFields',
        ref: jest.fn(),
      };
      const result = reservationFormFieldsField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      expect(result).toBeDefined();

      // React Testing Libraryでレンダリング
      const { getByTestId } = render(<>{result}</>);
      const triggerButton = getByTestId('trigger-onchange');

      // モックが呼ばれたことを確認
      expect(mockReservationFormFieldsEditor).toHaveBeenCalled();

      // ボタンをクリックしてonChangeをトリガー
      // これにより116行目のonChangeコールバックが実行される
      triggerButton.click();

      // field.onChangeが呼ばれたことを確認
      expect(fieldOnChange).toHaveBeenCalledWith([
        { label: 'テスト', type: 'text', required: false },
      ]);
    }
  });

  it('should pass errors to ReservationFormFieldsEditor when form has array errors', () => {
    mockReservationFormFieldsEditor.mockClear();

    const reservationFormFieldsField = courseFields.find((f) => f.name === 'reservationFormFields');
    if (reservationFormFieldsField?.render) {
      const mockField = {
        value: [{ label: '', type: 'text', required: false }],
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'reservationFormFields',
        ref: jest.fn(),
      };
      const mockErrors = [{ label: { message: 'ラベルは必須です', type: 'too_small' } }];
      const mockForm = {
        formState: { errors: { reservationFormFields: mockErrors } },
      };
      const result = reservationFormFieldsField.render({
        field: mockField as any,
        fieldState: {},
        form: mockForm as any,
      });
      render(<>{result}</>);

      expect(mockReservationFormFieldsEditor).toHaveBeenCalledWith(
        expect.objectContaining({ errors: mockErrors }),
      );
    }
  });

  it('should render duration field with custom Input component', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    expect(durationField?.render).toBeDefined();

    if (durationField?.render) {
      const fieldOnChange = jest.fn();
      const mockField = {
        value: 60,
        onChange: fieldOnChange,
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;
      expect(input).toBeDefined();
      expect(input.type).toBe('number');
      expect(input.step).toBe('15');
    }
  });

  it('should round duration value to nearest 15 on change', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    if (durationField?.render) {
      const fieldOnChange = jest.fn();
      const mockField = {
        value: 60,
        onChange: fieldOnChange,
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;

      // 37 -> rounds to 30 (Math.round(37/15)*15 = 2*15 = 30)
      Object.defineProperty(input, 'value', { writable: true, value: '37' });
      input.dispatchEvent(new Event('change', { bubbles: true }));
      expect(fieldOnChange).toHaveBeenCalledWith(30);
    }
  });

  it('should set duration to 0 on empty string input', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    if (durationField?.render) {
      const fieldOnChange = jest.fn();
      const mockField = {
        value: 60,
        onChange: fieldOnChange,
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;

      Object.defineProperty(input, 'value', { writable: true, value: '' });
      input.dispatchEvent(new Event('change', { bubbles: true }));
      expect(fieldOnChange).toHaveBeenCalledWith('');
    }
  });

  it('should handle duration field with null value', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    if (durationField?.render) {
      const mockField = {
        value: null,
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;
      expect(input.value).toBe('0');
    }
  });

  it('should handle duration field with undefined value', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    if (durationField?.render) {
      const mockField = {
        value: undefined,
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;
      expect(input.value).toBe('');
    }
  });

  it('should handle duration field with empty string value', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    if (durationField?.render) {
      const mockField = {
        value: '',
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;
      expect(input.value).toBe('');
    }
  });

  it('should handle duration field with NaN value', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    if (durationField?.render) {
      const mockField = {
        value: NaN,
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;
      expect(input.value).toBe('');
    }
  });

  it('should blur input on wheel event for duration field', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    if (durationField?.render) {
      const mockField = {
        value: 60,
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;
      const blurSpy = jest.spyOn(input, 'blur');

      input.dispatchEvent(new WheelEvent('wheel', { bubbles: true }));
      expect(blurSpy).toHaveBeenCalled();
    }
  });

  it('should handle duration onChange with NaN input', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    if (durationField?.render) {
      const fieldOnChange = jest.fn();
      const mockField = {
        value: 60,
        onChange: fieldOnChange,
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;

      Object.defineProperty(input, 'value', { writable: true, value: 'abc' });
      input.dispatchEvent(new Event('change', { bubbles: true }));
      expect(fieldOnChange).toHaveBeenCalledWith('');
    }
  });

  it('should clamp negative duration to 0', () => {
    const durationField = courseFields.find((f) => f.name === 'duration');
    if (durationField?.render) {
      const fieldOnChange = jest.fn();
      const mockField = {
        value: 60,
        onChange: fieldOnChange,
        onBlur: jest.fn(),
        name: 'duration',
        ref: jest.fn(),
      };
      const result = durationField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      const { container } = render(<>{result}</>);
      const input = container.querySelector('input') as HTMLInputElement;

      Object.defineProperty(input, 'value', { writable: true, value: '-30' });
      input.dispatchEvent(new Event('change', { bubbles: true }));
      expect(fieldOnChange).toHaveBeenCalledWith(0);
    }
  });

  it('should have isActive field as boolean toggle with colSpan', () => {
    const isActiveField = courseFields.find((f) => f.name === 'isActive');
    expect(isActiveField).toBeDefined();
    expect(isActiveField?.type).toBe('boolean');
    expect(isActiveField?.description).toBe('有効/無効を切り替え');
    expect(isActiveField?.colSpan).toBe(4);
  });

  it('should have schedules field with correct configuration', () => {
    const schedulesField = courseFields.find((f) => f.name === 'schedules');
    expect(schedulesField).toBeDefined();
    expect(schedulesField?.label).toBe('メニュースケジュール');
    expect(schedulesField?.description).toBe('メニューのスケジュールを設定します');
    expect(schedulesField?.render).toBeDefined();

    // render関数が正しく動作することを確認
    if (schedulesField?.render) {
      const mockField = {
        value: [],
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'schedules',
        ref: jest.fn(),
      };
      const result = schedulesField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      expect(result).toBeDefined();
    }
  });

  it('should handle schedules with null value in render', () => {
    const schedulesField = courseFields.find((f) => f.name === 'schedules');
    if (schedulesField?.render) {
      const mockField = {
        value: null,
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'schedules',
        ref: jest.fn(),
      };
      const result = schedulesField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      expect(result).toBeDefined();
    }
  });

  it('should handle schedules with undefined value in render', () => {
    const schedulesField = courseFields.find((f) => f.name === 'schedules');
    if (schedulesField?.render) {
      const mockField = {
        value: undefined,
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'schedules',
        ref: jest.fn(),
      };
      const result = schedulesField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      expect(result).toBeDefined();
    }
  });

  it('should call onChange when schedules editor changes value', () => {
    mockSchedulesFormEditor.mockClear();

    const schedulesField = courseFields.find((f) => f.name === 'schedules');
    if (schedulesField?.render) {
      const fieldOnChange = jest.fn();
      const mockField = {
        value: [],
        onChange: fieldOnChange,
        onBlur: jest.fn(),
        name: 'schedules',
        ref: jest.fn(),
      };
      const result = schedulesField.render({
        field: mockField as any,
        fieldState: {},
        form: {} as any,
      });
      expect(result).toBeDefined();

      // React Testing Libraryでレンダリング
      const { getByTestId } = render(<>{result}</>);
      const triggerButton = getByTestId('trigger-schedules-onchange');

      // モックが呼ばれたことを確認
      expect(mockSchedulesFormEditor).toHaveBeenCalled();

      // ボタンをクリックしてonChangeをトリガー
      triggerButton.click();

      // field.onChangeが呼ばれたことを確認
      expect(fieldOnChange).toHaveBeenCalledWith([{ startTime: '10:00', endTime: '11:00' }]);
    }
  });

  it('should pass errors to SchedulesFormEditor when form has array errors', () => {
    mockSchedulesFormEditor.mockClear();

    const schedulesField = courseFields.find((f) => f.name === 'schedules');
    if (schedulesField?.render) {
      const mockField = {
        value: [{ startTime: '', endTime: '' }],
        onChange: jest.fn(),
        onBlur: jest.fn(),
        name: 'schedules',
        ref: jest.fn(),
      };
      const mockErrors = [
        {
          startTime: { message: '開始時刻はHH:mm形式で入力してください', type: 'invalid_string' },
          endTime: { message: '終了時刻はHH:mm形式で入力してください', type: 'invalid_string' },
        },
      ];
      const mockForm = {
        formState: { errors: { schedules: mockErrors } },
      };
      const result = schedulesField.render({
        field: mockField as any,
        fieldState: {},
        form: mockForm as any,
      });
      render(<>{result}</>);

      expect(mockSchedulesFormEditor).toHaveBeenCalledWith(
        expect.objectContaining({ errors: mockErrors }),
      );
    }
  });

  it('should have reminderMailTemplates field', () => {
    const reminderMailTemplatesField = courseFields.find((f) => f.name === 'reminderMailTemplates');
    expect(reminderMailTemplatesField).toBeDefined();
    expect(reminderMailTemplatesField?.label).toBe('リマインダーメールテンプレート');
    expect(reminderMailTemplatesField?.description).toBe(
      '予約リマインダーとして送信するメールテンプレートを設定します',
    );
    expect(reminderMailTemplatesField?.render).toBeUndefined();
  });

  it('should have confirmationMailTemplateId field', () => {
    const confirmationMailTemplateIdField = courseFields.find(
      (f) => f.name === 'confirmationMailTemplateId',
    );
    expect(confirmationMailTemplateIdField).toBeDefined();
    expect(confirmationMailTemplateIdField?.label).toBe('確認メールテンプレート');
    expect(confirmationMailTemplateIdField?.type).toBe('select');
  });

  it('should have cancelMailTemplateId field', () => {
    const cancelMailTemplateIdField = courseFields.find((f) => f.name === 'cancelMailTemplateId');
    expect(cancelMailTemplateIdField).toBeDefined();
    expect(cancelMailTemplateIdField?.label).toBe('キャンセルメールテンプレート');
    expect(cancelMailTemplateIdField?.type).toBe('select');
  });

  it('should have all schedule-related fields in fieldNames', () => {
    const fieldNames = courseFields.map((f) => f.name);
    expect(fieldNames).toContain('schedules');
    expect(fieldNames).toContain('reminderMailTemplates');
    expect(fieldNames).toContain('confirmationMailTemplateId');
    expect(fieldNames).toContain('cancelMailTemplateId');
  });

  it('should have isCancellable field', () => {
    const isCancellableField = courseFields.find((f) => f.name === 'isCancellable');
    expect(isCancellableField).toBeDefined();
    expect(isCancellableField?.type).toBe('boolean');
    expect(isCancellableField?.colSpan).toBe(3);
  });

  it('should have cancelHours field', () => {
    const cancelHoursField = courseFields.find((f) => f.name === 'cancelHours');
    expect(cancelHoursField).toBeDefined();
    expect(cancelHoursField?.type).toBe('number');
    expect(cancelHoursField?.colSpan).toBe(3);
  });

  it('should have acceptStartDays field', () => {
    const acceptStartDaysField = courseFields.find((f) => f.name === 'acceptStartDays');
    expect(acceptStartDaysField).toBeDefined();
    expect(acceptStartDaysField?.type).toBe('number');
    expect(acceptStartDaysField?.colSpan).toBe(3);
  });

  it('should have acceptHours field', () => {
    const acceptHoursField = courseFields.find((f) => f.name === 'acceptHours');
    expect(acceptHoursField).toBeDefined();
    expect(acceptHoursField?.type).toBe('number');
    expect(acceptHoursField?.colSpan).toBe(3);
  });

  it('should have validStartAt and validEndAt fields with halfWidth', () => {
    const validStartAtField = courseFields.find((f) => f.name === 'validStartAt');
    const validEndAtField = courseFields.find((f) => f.name === 'validEndAt');
    expect(validStartAtField).toBeDefined();
    expect(validEndAtField).toBeDefined();
    expect(validStartAtField?.type).toBe('datepicker');
    expect(validEndAtField?.type).toBe('datepicker');
    expect(validStartAtField?.halfWidth).toBe(true);
    expect(validEndAtField?.halfWidth).toBe(true);
  });

  it('should have capacity, duration, basePrice fields with colSpan', () => {
    const capacityField = courseFields.find((f) => f.name === 'capacity');
    const durationField = courseFields.find((f) => f.name === 'duration');
    const basePriceField = courseFields.find((f) => f.name === 'basePrice');
    expect(capacityField?.colSpan).toBe(3);
    expect(durationField?.colSpan).toBe(3);
    expect(basePriceField?.colSpan).toBe(3);
  });

  it('should pass validation when validStartAt and validEndAt are null', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: null,
      validEndAt: null,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when validStartAt and validEndAt are the same date', () => {
    const sameDate = new Date('2024-01-01');
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: sameDate,
      validEndAt: sameDate,
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when schedules has id field', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      schedules: [
        {
          id: 'schedule-id-123',
          startTime: '10:00',
          endTime: '11:00',
        },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when schedules has all optional fields as undefined', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      schedules: [
        {
          startTime: '10:00',
          endTime: '11:00',
          recurrencePattern: undefined,
          recurrenceStartAt: undefined,
          recurrenceEndAt: undefined,
          recurrenceCount: undefined,
          exceptionDates: undefined,
        },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when schedules has recurrenceCount as number', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      schedules: [
        {
          startTime: '10:00',
          endTime: '11:00',
          recurrenceCount: 5,
        },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should handle schedules with multiple items', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      schedules: [
        { startTime: '09:00', endTime: '10:00', capacity: 10 },
        { startTime: '14:00', endTime: '15:00', capacity: 15 },
        { startTime: '18:00', endTime: '19:00' },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate reminderMailTemplates with multiple items', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reminderMailTemplates: [
        { mailTemplateId: 'template-1', hoursBefore: 7 },
        { mailTemplateId: 'template-2', hoursBefore: 3 },
        { mailTemplateId: 'template-3', hoursBefore: 1 },
      ],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should pass validation when reminderMailTemplates has hoursBefore as 0', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      reminderMailTemplates: [{ mailTemplateId: 'template-1', hoursBefore: 0 }],
    };
    const result = courseCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate dateValidationRefine when both dates are provided and validStartAt is before validEndAt', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: new Date('2024-01-01'),
      validEndAt: new Date('2024-12-31'),
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate dateValidationRefine when both dates are provided and validStartAt equals validEndAt', () => {
    const sameDate = new Date('2024-06-15');
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: sameDate,
      validEndAt: sameDate,
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate dateValidationRefine when only validStartAt is null', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: null,
      validEndAt: new Date('2024-12-31'),
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate dateValidationRefine when only validEndAt is null', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: new Date('2024-01-01'),
      validEndAt: null,
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate dateValidationRefine when both dates are null', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
      validStartAt: null,
      validEndAt: null,
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate dateValidationRefine when both dates are undefined', () => {
    const validData = {
      name: 'メニュー名',
      description: '説明',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 3000,
    };
    const result = courseUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});
