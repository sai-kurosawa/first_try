import React from 'react';
import {
  sessionCreateSchema,
  sessionUpdateSchema,
  sessionCreateFields,
  sessionUpdateFields,
} from './session-utils';

describe('sessionCreateSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      scheduleId: 'schedule-1',
      date: new Date('2024-01-01'),
      startTime: '10:00',
      endTime: '11:00',
      isActive: true,
    };
    const result = sessionCreateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail if scheduleId is empty', () => {
    const invalidData = {
      scheduleId: '',
      date: new Date('2024-01-01'),
      startTime: '10:00',
      endTime: '11:00',
    };
    const result = sessionCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('メニュースケジュールは必須です');
    }
  });

  it('should fail if startTime is empty', () => {
    const invalidData = {
      scheduleId: 'schedule-1',
      date: new Date('2024-01-01'),
      startTime: '',
      endTime: '11:00',
    };
    const result = sessionCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('開始時間は必須です');
    }
  });

  it('should fail if endTime is empty', () => {
    const invalidData = {
      scheduleId: 'schedule-1',
      date: new Date('2024-01-01'),
      startTime: '10:00',
      endTime: '',
    };
    const result = sessionCreateSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('終了時間は必須です');
    }
  });

  it('should default isActive to true', () => {
    const data = {
      scheduleId: 'schedule-1',
      date: new Date('2024-01-01'),
      startTime: '10:00',
      endTime: '11:00',
    };
    const result = sessionCreateSchema.safeParse(data);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isActive).toBe(true);
    }
  });
});

describe('sessionUpdateSchema', () => {
  it('should validate correct data with all fields', () => {
    const validData = {
      date: new Date('2024-01-01'),
      startTime: '10:00',
      endTime: '11:00',
      isActive: false,
    };
    const result = sessionUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should allow all fields to be optional', () => {
    const validData = {};
    const result = sessionUpdateSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

describe('sessionCreateFields', () => {
  it('should be defined correctly', () => {
    expect(sessionCreateFields.length).toBeGreaterThan(0);
    expect(sessionCreateFields.find((f) => f.name === 'scheduleId')).toBeDefined();
    expect(sessionCreateFields.find((f) => f.name === 'date')).toBeDefined();
    expect(sessionCreateFields.find((f) => f.name === 'startTime')).toBeDefined();
    expect(sessionCreateFields.find((f) => f.name === 'endTime')).toBeDefined();
    expect(sessionCreateFields.find((f) => f.name === 'isActive')).toBeDefined();
  });

  it('should have date field with datepicker type', () => {
    const dateField = sessionCreateFields.find((f) => f.name === 'date');
    expect(dateField).toBeDefined();
    expect(dateField?.type).toBe('datepicker');
  });

  it('should have startTime field with time type', () => {
    const startTimeField = sessionCreateFields.find((f) => f.name === 'startTime');
    expect(startTimeField).toBeDefined();
    expect(startTimeField?.type).toBe('time');
  });

  it('should have endTime field with time type', () => {
    const endTimeField = sessionCreateFields.find((f) => f.name === 'endTime');
    expect(endTimeField).toBeDefined();
    expect(endTimeField?.type).toBe('time');
  });

  it('should have isActive field with boolean type', () => {
    const isActiveField = sessionCreateFields.find((f) => f.name === 'isActive');
    expect(isActiveField).toBeDefined();
    expect(isActiveField?.type).toBe('boolean');
  });
});

describe('sessionUpdateFields', () => {
  it('should be defined correctly', () => {
    expect(sessionUpdateFields.length).toBeGreaterThan(0);
    expect(sessionUpdateFields.find((f) => f.name === 'date')).toBeDefined();
    expect(sessionUpdateFields.find((f) => f.name === 'startTime')).toBeDefined();
    expect(sessionUpdateFields.find((f) => f.name === 'endTime')).toBeDefined();
    expect(sessionUpdateFields.find((f) => f.name === 'isActive')).toBeDefined();
  });

  it('should have date field with datepicker type', () => {
    const dateField = sessionUpdateFields.find((f) => f.name === 'date');
    expect(dateField).toBeDefined();
    expect(dateField?.type).toBe('datepicker');
  });

  it('should have startTime field with time type', () => {
    const startTimeField = sessionUpdateFields.find((f) => f.name === 'startTime');
    expect(startTimeField).toBeDefined();
    expect(startTimeField?.type).toBe('time');
  });

  it('should have endTime field with time type', () => {
    const endTimeField = sessionUpdateFields.find((f) => f.name === 'endTime');
    expect(endTimeField).toBeDefined();
    expect(endTimeField?.type).toBe('time');
  });

  it('should have isActive field with boolean type', () => {
    const isActiveField = sessionUpdateFields.find((f) => f.name === 'isActive');
    expect(isActiveField).toBeDefined();
    expect(isActiveField?.type).toBe('boolean');
  });
});
