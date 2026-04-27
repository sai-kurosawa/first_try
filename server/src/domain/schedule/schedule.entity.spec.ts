import { Schedule } from './schedule.entity';

describe('Schedule Entity', () => {
  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';
  const mockCourseId = 'course-123';

  describe('create', () => {
    it('should create a new schedule', () => {
      const schedule = Schedule.create({
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      expect(schedule.id).toBeDefined();
      expect(schedule.courseId).toBe(mockCourseId);
      expect(schedule.storeId).toBe(mockStoreId);
      expect(schedule.organizationId).toBe(mockOrganizationId);
      expect(schedule.startTime).toBe('10:00');
      expect(schedule.endTime).toBe('11:00');
      expect(schedule.isActive).toBe(true);
      expect(schedule.createdAt).toBeInstanceOf(Date);
      expect(schedule.updatedAt).toBeInstanceOf(Date);
    });

    it('should create schedule with isActive false', () => {
      const schedule = Schedule.create({
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
        isActive: false,
      });

      expect(schedule.isActive).toBe(false);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute schedule from persistence', () => {
      const now = new Date();

      const schedule = Schedule.reconstitute({
        id: 'schedule-123',
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });

      expect(schedule.id).toBe('schedule-123');
      expect(schedule.courseId).toBe(mockCourseId);
      expect(schedule.isActive).toBe(true);
    });
  });

  describe('update', () => {
    it('should update schedule properties', () => {
      const schedule = Schedule.create({
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      const updatedSchedule = schedule.update({
        isActive: false,
      });

      expect(updatedSchedule.isActive).toBe(false);
      expect(updatedSchedule.updatedAt.getTime()).toBeGreaterThanOrEqual(
        schedule.updatedAt.getTime(),
      );
    });

    it('should throw error when startTime is after endTime', () => {
      const schedule = Schedule.create({
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      expect(() => {
        schedule.update({
          startTime: '12:00',
          endTime: '11:00',
        });
      }).toThrow('Start time must be before end time');
    });

    it('should throw error when startTime equals endTime', () => {
      const schedule = Schedule.create({
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      expect(() => {
        schedule.update({
          startTime: '10:00',
          endTime: '10:00',
        });
      }).toThrow('Start time must be before end time');
    });
  });

  describe('create validation', () => {
    it('should throw error when startTime is after endTime', () => {
      expect(() => {
        Schedule.create({
          courseId: mockCourseId,
          storeId: mockStoreId,
          organizationId: mockOrganizationId,
          startTime: '12:00',
          endTime: '11:00',
        });
      }).toThrow('Start time must be before end time');
    });

    it('should throw error when startTime equals endTime', () => {
      expect(() => {
        Schedule.create({
          courseId: mockCourseId,
          storeId: mockStoreId,
          organizationId: mockOrganizationId,
          startTime: '10:00',
          endTime: '10:00',
        });
      }).toThrow('Start time must be before end time');
    });

    it('should throw error when startTime is invalid format', () => {
      expect(() => {
        Schedule.create({
          courseId: mockCourseId,
          storeId: mockStoreId,
          organizationId: mockOrganizationId,
          startTime: '25:00',
          endTime: '11:00',
        });
      }).toThrow('Start time and end time must be in HH:mm format');
    });

    it('should throw error when endTime is invalid format', () => {
      expect(() => {
        Schedule.create({
          courseId: mockCourseId,
          storeId: mockStoreId,
          organizationId: mockOrganizationId,
          startTime: '10:00',
          endTime: '25:00',
        });
      }).toThrow('Start time and end time must be in HH:mm format');
    });
  });

  describe('update validation', () => {
    it('should throw error when startTime is invalid format', () => {
      const schedule = Schedule.create({
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      expect(() => {
        schedule.update({
          startTime: '25:00',
        });
      }).toThrow('Start time must be in HH:mm format');
    });

    it('should throw error when endTime is invalid format', () => {
      const schedule = Schedule.create({
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
      });

      expect(() => {
        schedule.update({
          endTime: '25:00',
        });
      }).toThrow('End time must be in HH:mm format');
    });
  });

  describe('getters', () => {
    it('should return all property values', () => {
      const now = new Date();
      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 30);

      const schedule = Schedule.create({
        courseId: mockCourseId,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        startTime: '10:00',
        endTime: '11:00',
        isActive: false,
        recurrencePattern: 'weekly',
        recurrenceEndAt,
        recurrenceCount: 10,
        exceptionDates: '2024-01-15,2024-01-22',
      });

      expect(schedule.id).toBeDefined();
      expect(schedule.courseId).toBe(mockCourseId);
      expect(schedule.storeId).toBe(mockStoreId);
      expect(schedule.organizationId).toBe(mockOrganizationId);
      expect(schedule.startTime).toBe('10:00');
      expect(schedule.endTime).toBe('11:00');
      expect(schedule.isActive).toBe(false);
      expect(schedule.recurrencePattern).toBe('weekly');
      expect(schedule.recurrenceEndAt).toEqual(recurrenceEndAt);
      expect(schedule.recurrenceCount).toBe(10);
      expect(schedule.exceptionDates).toBe('2024-01-15,2024-01-22');
      expect(schedule.createdAt).toBeInstanceOf(Date);
      expect(schedule.updatedAt).toBeInstanceOf(Date);
    });
  });
});
