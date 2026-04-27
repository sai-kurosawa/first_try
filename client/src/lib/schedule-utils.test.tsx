import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  formatRecurrenceLabel,
  scheduleCreateSchema,
  scheduleUpdateSchema,
  scheduleCreateFields,
  scheduleUpdateFields,
} from './schedule-utils';
import { RadioGroup, RadioGroupItem } from '@/components/common/Radio';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';

// Mock components
jest.mock('@/components/common/Radio', () => ({
  RadioGroup: ({ children, value, onValueChange, className }: any) => (
    <div data-testid="radio-group" data-value={value} className={className}>
      {children}
    </div>
  ),
  RadioGroupItem: ({ value }: any) => (
    <input type="radio" data-testid={`radio-${value}`} value={value} />
  ),
}));

jest.mock('@/components/ui/checkbox', () => ({
  Checkbox: ({ checked, onCheckedChange }: any) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (onCheckedChange) {
        onCheckedChange(e.target.checked);
      }
    };
    return (
      <input type="checkbox" checked={checked} onChange={handleChange} data-testid="checkbox" />
    );
  },
}));

jest.mock('@/components/ui/input', () => ({
  Input: (props: any) => <input {...props} data-testid="input" />,
}));

jest.mock('@/components/common/DatePicker', () => ({
  DatePicker: ({ value, onChange, placeholder }: any) => (
    <input
      type="date"
      data-testid="datepicker"
      value={value ? value.toISOString().split('T')[0] : ''}
      onChange={(e) => onChange(e.target.value ? new Date(e.target.value) : null)}
      placeholder={placeholder}
    />
  ),
}));

describe('formatRecurrenceLabel', () => {
  it('should return "なし" for undefined', () => {
    expect(formatRecurrenceLabel(undefined)).toBe('なし');
  });

  it('should return "なし" for null', () => {
    expect(formatRecurrenceLabel(null)).toBe('なし');
  });

  it('should return "なし" for "none"', () => {
    expect(formatRecurrenceLabel('none')).toBe('なし');
  });

  it('should return "なし" for empty string', () => {
    expect(formatRecurrenceLabel('')).toBe('なし');
  });

  it('should return "毎日" for "daily"', () => {
    expect(formatRecurrenceLabel('daily')).toBe('毎日');
  });

  it('should return "毎週" for "weekly" without weekdays', () => {
    expect(formatRecurrenceLabel('weekly')).toBe('毎週');
  });

  it('should return "隔週" for "biweekly" without weekdays', () => {
    expect(formatRecurrenceLabel('biweekly')).toBe('隔週');
  });

  it('should return "毎月" for "monthly"', () => {
    expect(formatRecurrenceLabel('monthly')).toBe('毎月');
  });

  it('should return "毎週(月・水)" for "weekly:mon,wed"', () => {
    expect(formatRecurrenceLabel('weekly:mon,wed')).toBe('毎週(月・水)');
  });

  it('should return "隔週(月・火)" for "biweekly:mon,tue"', () => {
    expect(formatRecurrenceLabel('biweekly:mon,tue')).toBe('隔週(月・火)');
  });

  it('should return "毎週(月・火・水・木・金・土・日)" for "weekly:mon,tue,wed,thu,fri,sat,sun"', () => {
    expect(formatRecurrenceLabel('weekly:mon,tue,wed,thu,fri,sat,sun')).toBe(
      '毎週(月・火・水・木・金・土・日)',
    );
  });

  it('should return "毎週" for "weekly:" with empty weekdays', () => {
    expect(formatRecurrenceLabel('weekly:')).toBe('毎週');
  });

  it('should return "毎週" for "weekly: " with only whitespace', () => {
    expect(formatRecurrenceLabel('weekly: ')).toBe('毎週');
  });

  it('should return raw type for unknown pattern', () => {
    expect(formatRecurrenceLabel('unknown_pattern')).toBe('unknown_pattern');
  });

  it('should trim pattern type', () => {
    expect(formatRecurrenceLabel('  weekly  :mon')).toBe('毎週(月)');
  });

  it('should ignore invalid weekday codes', () => {
    expect(formatRecurrenceLabel('weekly:mon,invalid,wed')).toBe('毎週(月・水)');
  });

  it('should include holiday in sorted order (last)', () => {
    expect(formatRecurrenceLabel('weekly:holiday,mon,wed')).toBe('毎週(月・水・祝)');
  });

  it('should sort weekdays correctly with holiday', () => {
    expect(formatRecurrenceLabel('weekly:holiday,sun,mon,tue')).toBe('毎週(月・火・日・祝)');
  });

  it('should handle biweekly with holiday', () => {
    expect(formatRecurrenceLabel('biweekly:holiday,wed')).toBe('隔週(水・祝)');
  });
});

describe('scheduleCreateSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      courseId: 'course-1',
      startTime: '10:00',
      endTime: '11:00',
      recurrencePattern: 'none' as const,
    };
    const result = scheduleCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if courseId is empty', () => {
    const invalidData = {
      courseId: '',
      startTime: '10:00',
      endTime: '11:00',
      isBookable: true,
      recurrencePattern: 'none' as const,
    };
    const result = scheduleCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('メニューは必須です');
    }
  });

  it('should fail if startTime is empty', () => {
    const invalidData = {
      courseId: 'course-1',
      startTime: '',
      endTime: '11:00',
      isBookable: true,
      recurrencePattern: 'none' as const,
    };
    const result = scheduleCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('開始時刻は必須です');
    }
  });

  it('should fail if endTime is empty', () => {
    const invalidData = {
      courseId: 'course-1',
      startTime: '10:00',
      endTime: '',
      isBookable: true,
      recurrencePattern: 'none' as const,
    };
    const result = scheduleCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('終了時刻は必須です');
    }
  });

  it('should default recurrencePattern to none', () => {
    const data = {
      courseId: 'course-1',
      startTime: '10:00',
      endTime: '11:00',
    };
    const result = scheduleCreateSchema.safeParse(data);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.recurrencePattern).toBe('none');
    }
  });

  it('should fail if recurrencePattern is weekly without recurrenceWeekdays', () => {
    const invalidData = {
      courseId: 'course-1',
      startTime: '10:00',
      endTime: '11:00',
      isBookable: true,
      recurrencePattern: 'weekly' as const,
      recurrenceWeekdays: [],
    };
    const result = scheduleCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('毎週/隔週の場合は曜日を1つ以上選択してください');
    }
  });

  it('should pass if recurrencePattern is weekly with recurrenceWeekdays', () => {
    const validData = {
      courseId: 'course-1',
      startTime: '10:00',
      endTime: '11:00',
      isBookable: true,
      recurrencePattern: 'weekly' as const,
      recurrenceWeekdays: ['mon', 'wed', 'fri'] as const,
    };
    const result = scheduleCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should accept optional fields', () => {
    const validData = {
      courseId: 'course-1',
      startTime: '10:00',
      endTime: '11:00',
      recurrencePattern: 'none' as const,
      recurrenceStartAt: new Date('2024-01-01T09:00'),
      recurrenceEndAt: new Date('2024-12-31T23:59'),
      recurrenceCount: 10,
      exceptionDates: '2024-01-15,2024-01-22',
    };
    const result = scheduleCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

describe('scheduleUpdateSchema', () => {
  it('should have same validation rules as create schema', () => {
    const validData = {
      courseId: 'course-1',
      startTime: '10:00',
      endTime: '11:00',
      recurrencePattern: 'none' as const,
    };
    const result = scheduleUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

describe('scheduleCreateFields', () => {
  it('should be defined correctly', () => {
    expect(scheduleCreateFields.length).toBeGreaterThan(0);
    expect(scheduleCreateFields.find((f) => f.name === 'courseId')).toBeDefined();
    expect(scheduleCreateFields.find((f) => f.name === 'startTime')).toBeDefined();
    expect(scheduleCreateFields.find((f) => f.name === 'endTime')).toBeDefined();
    expect(scheduleCreateFields.find((f) => f.name === 'recurrencePattern')).toBeDefined();
  });

  it('should have recurrencePattern field with radio type', () => {
    const recurrencePatternField = scheduleCreateFields.find((f) => f.name === 'recurrencePattern');
    expect(recurrencePatternField).toBeDefined();
    expect(recurrencePatternField?.type).toBe('radio');
    expect(recurrencePatternField?.options).toBeDefined();
    expect(recurrencePatternField?.options).toHaveLength(5);
    expect(recurrencePatternField?.options?.[0]).toEqual({ value: 'none', label: '無し' });
    expect(recurrencePatternField?.options?.[1]).toEqual({ value: 'daily', label: '毎日' });
    expect(recurrencePatternField?.options?.[2]).toEqual({ value: 'weekly', label: '毎週' });
    expect(recurrencePatternField?.options?.[3]).toEqual({ value: 'biweekly', label: '隔週' });
    expect(recurrencePatternField?.options?.[4]).toEqual({ value: 'monthly', label: '毎月' });
  });

  it('should render recurrenceWeekdays field when recurrencePattern is weekly', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    expect(recurrenceWeekdaysField).toBeDefined();
    expect(recurrenceWeekdaysField?.render).toBeDefined();

    const mockField = {
      value: [],
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};
    const mockForm = {
      watch: jest.fn().mockReturnValue('weekly'),
    };

    render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: mockForm as any,
        })}
      </div>,
    );

    expect(screen.getByText('月')).toBeInTheDocument();
    expect(screen.getByText('火')).toBeInTheDocument();
    expect(screen.getByText('水')).toBeInTheDocument();
    expect(screen.getByText('木')).toBeInTheDocument();
    expect(screen.getByText('金')).toBeInTheDocument();
    expect(screen.getByText('土')).toBeInTheDocument();
    expect(screen.getByText('日')).toBeInTheDocument();
  });

  it('should render recurrenceWeekdays field when recurrencePattern is biweekly', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    const mockField = {
      value: [],
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};
    const mockForm = {
      watch: jest.fn().mockReturnValue('biweekly'),
    };

    render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: mockForm as any,
        })}
      </div>,
    );

    expect(screen.getByText('月')).toBeInTheDocument();
  });

  it('should not render recurrenceWeekdays field when recurrencePattern is none', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    const mockField = {
      value: [],
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};
    const mockForm = {
      watch: jest.fn().mockReturnValue('none'),
    };

    const { container } = render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: mockForm as any,
        })}
      </div>,
    );

    // Should return null, so container should only have the wrapper div
    expect(container.firstChild?.textContent).toBe('');
    expect(screen.queryByText('月')).not.toBeInTheDocument();
  });

  it('should not render recurrenceWeekdays field when form is not provided', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    const mockField = {
      value: [],
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};

    const { container } = render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: undefined,
        })}
      </div>,
    );

    // Should return null, so container should only have the wrapper div
    expect(container.firstChild?.textContent).toBe('');
    expect(screen.queryByText('月')).not.toBeInTheDocument();
  });

  it('should handle checkbox change for recurrenceWeekdays', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    const mockField = {
      value: [],
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};
    const mockForm = {
      watch: jest.fn().mockReturnValue('weekly'),
    };

    render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: mockForm as any,
        })}
      </div>,
    );

    const checkboxes = screen.getAllByTestId('checkbox');
    // Check the first checkbox (mon)
    fireEvent.click(checkboxes[0]);

    expect(mockField.onChange).toHaveBeenCalledWith(['mon']);
  });

  it('should handle unchecking a weekday', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    const mockField = {
      value: ['mon', 'wed'],
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};
    const mockForm = {
      watch: jest.fn().mockReturnValue('weekly'),
    };

    render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: mockForm as any,
        })}
      </div>,
    );

    const checkboxes = screen.getAllByTestId('checkbox');
    // First checkbox is 'mon', uncheck it (it's already checked)
    fireEvent.click(checkboxes[0]);

    expect(mockField.onChange).toHaveBeenCalledWith(['wed']);
  });

  it('should have startTime field with time type', () => {
    const startTimeField = scheduleCreateFields.find((f) => f.name === 'startTime');
    expect(startTimeField).toBeDefined();
    expect(startTimeField?.type).toBe('time');
  });

  it('should have endTime field with time type', () => {
    const endTimeField = scheduleCreateFields.find((f) => f.name === 'endTime');
    expect(endTimeField).toBeDefined();
    expect(endTimeField?.type).toBe('time');
  });

  it('should have recurrenceEndAt field with datepicker type', () => {
    const recurrenceEndAtField = scheduleCreateFields.find((f) => f.name === 'recurrenceEndAt');
    expect(recurrenceEndAtField).toBeDefined();
    expect(recurrenceEndAtField?.type).toBe('datepicker');
  });

  it('should have recurrenceStartAt field with datepicker type', () => {
    const recurrenceStartAtField = scheduleCreateFields.find((f) => f.name === 'recurrenceStartAt');
    expect(recurrenceStartAtField).toBeDefined();
    expect(recurrenceStartAtField?.type).toBe('datepicker');
  });

  it('should handle recurrenceWeekdays with null value', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    const mockField = {
      value: null as any,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};
    const mockForm = {
      watch: jest.fn().mockReturnValue('weekly'),
    };

    render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: mockForm as any,
        })}
      </div>,
    );

    expect(screen.getByText('月')).toBeInTheDocument();
  });

  it('should render holiday checkbox next to Sunday', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    const mockField = {
      value: [],
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};
    const mockForm = {
      watch: jest.fn().mockReturnValue('weekly'),
    };

    render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: mockForm as any,
        })}
      </div>,
    );

    expect(screen.getByText('祝')).toBeInTheDocument();
  });

  it('should handle holiday checkbox check', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    const mockField = {
      value: [],
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};
    const mockForm = {
      watch: jest.fn().mockReturnValue('weekly'),
    };

    render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: mockForm as any,
        })}
      </div>,
    );

    // 祝日のチェックボックスを探す（日曜日の後に表示される）
    const checkboxes = screen.getAllByTestId('checkbox');
    // 最後のチェックボックスが祝日のチェックボックス
    const holidayCheckbox = checkboxes[checkboxes.length - 1];

    // 祝日をチェック
    fireEvent.click(holidayCheckbox);

    expect(mockField.onChange).toHaveBeenCalledWith(['holiday']);
  });

  it('should handle holiday checkbox uncheck', () => {
    const recurrenceWeekdaysField = scheduleCreateFields.find(
      (f) => f.name === 'recurrenceWeekdays',
    );
    const mockField = {
      value: ['holiday', 'mon'],
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceWeekdays',
      ref: jest.fn(),
    };
    const mockFieldState = {};
    const mockForm = {
      watch: jest.fn().mockReturnValue('weekly'),
    };

    render(
      <div>
        {recurrenceWeekdaysField!.render!({
          field: mockField as any,
          fieldState: mockFieldState,
          form: mockForm as any,
        })}
      </div>,
    );

    // 祝日のチェックボックスを探す
    const checkboxes = screen.getAllByTestId('checkbox');
    // 最後のチェックボックスが祝日のチェックボックス
    const holidayCheckbox = checkboxes[checkboxes.length - 1];

    // 祝日をアンチェック
    fireEvent.click(holidayCheckbox);

    expect(mockField.onChange).toHaveBeenCalledWith(['mon']);
  });
});

describe('scheduleUpdateFields', () => {
  it('should be defined correctly', () => {
    expect(scheduleUpdateFields.length).toBeGreaterThan(0);
    expect(scheduleUpdateFields.find((f) => f.name === 'courseId')).toBeDefined();
  });
});

describe('recurrenceStartAt field render', () => {
  it('should render with label "実施日" when recurrencePattern is none', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceStartAt');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceStartAt',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('none'),
    };

    render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    expect(screen.getByText('実施日')).toBeInTheDocument();
  });

  it('should render with label "開始日" when recurrencePattern is not none', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceStartAt');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceStartAt',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('daily'),
    };

    render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    expect(screen.getByText('開始日')).toBeInTheDocument();
  });

  it('should return null when form is not provided', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceStartAt');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceStartAt',
      ref: jest.fn(),
    };

    const { container } = render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: undefined,
        })}
      </div>,
    );

    expect(container.firstChild?.textContent).toBe('');
  });
});

describe('recurrenceEndAt field render', () => {
  it('should render when recurrencePattern is not none', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceEndAt');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceEndAt',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('daily'),
    };

    render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    expect(screen.getByText('終了日')).toBeInTheDocument();
  });

  it('should return null when recurrencePattern is none', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceEndAt');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceEndAt',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('none'),
    };

    const { container } = render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    expect(container.firstChild?.textContent).toBe('');
  });

  it('should return null when form is not provided', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceEndAt');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceEndAt',
      ref: jest.fn(),
    };

    const { container } = render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: undefined,
        })}
      </div>,
    );

    expect(container.firstChild?.textContent).toBe('');
  });
});

describe('recurrenceCount field render', () => {
  it('should render when recurrencePattern is not none', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceCount');
    const mockField = {
      value: 5,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceCount',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('daily'),
    };

    render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    expect(screen.getByText('繰り返し回数')).toBeInTheDocument();
  });

  it('should return null when recurrencePattern is none', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceCount');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceCount',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('none'),
    };

    const { container } = render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    expect(container.firstChild?.textContent).toBe('');
  });

  it('should return null when form is not provided', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceCount');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceCount',
      ref: jest.fn(),
    };

    const { container } = render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: undefined,
        })}
      </div>,
    );

    expect(container.firstChild?.textContent).toBe('');
  });

  it('should handle input change', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceCount');
    const mockField = {
      value: undefined,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceCount',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('daily'),
    };

    render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    const input = screen.getByTestId('input');
    fireEvent.change(input, { target: { value: '10' } });

    expect(mockField.onChange).toHaveBeenCalledWith(10);
  });

  it('should handle empty input', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'recurrenceCount');
    const mockField = {
      value: 5,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'recurrenceCount',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('daily'),
    };

    render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    const input = screen.getByTestId('input');
    fireEvent.change(input, { target: { value: '' } });

    expect(mockField.onChange).toHaveBeenCalledWith(undefined);
  });
});

describe('exceptionDates field render', () => {
  it('should render when recurrencePattern is not none', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'exceptionDates');
    const mockField = {
      value: '2025-01-01',
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'exceptionDates',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('daily'),
    };

    render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    expect(screen.getByText('除外日')).toBeInTheDocument();
  });

  it('should return null when recurrencePattern is none', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'exceptionDates');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'exceptionDates',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('none'),
    };

    const { container } = render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    expect(container.firstChild?.textContent).toBe('');
  });

  it('should return null when form is not provided', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'exceptionDates');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'exceptionDates',
      ref: jest.fn(),
    };

    const { container } = render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: undefined,
        })}
      </div>,
    );

    expect(container.firstChild?.textContent).toBe('');
  });

  it('should handle null value', () => {
    const field = scheduleCreateFields.find((f) => f.name === 'exceptionDates');
    const mockField = {
      value: null,
      onChange: jest.fn(),
      onBlur: jest.fn(),
      name: 'exceptionDates',
      ref: jest.fn(),
    };
    const mockForm = {
      watch: jest.fn().mockReturnValue('daily'),
    };

    render(
      <div>
        {field!.render!({
          field: mockField as any,
          fieldState: {},
          form: mockForm as any,
        })}
      </div>,
    );

    const input = screen.getByTestId('input');
    expect(input).toHaveValue('');
  });
});
