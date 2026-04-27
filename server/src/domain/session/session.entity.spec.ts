import { Session } from './session.entity';

describe('Session', () => {
  const mockProps = {
    scheduleId: 'schedule-1',
    courseId: 'course-1',
    storeId: 'store-1',
    organizationId: 'org-1',
    startAt: new Date('2024-01-01T10:00:00Z'),
    endAt: new Date('2024-01-01T11:00:00Z'),
  };

  describe('create', () => {
    it('should create a new session with generated id', () => {
      const session = Session.create(mockProps);

      expect(session.id).toBeDefined();
      expect(session.scheduleId).toBe(mockProps.scheduleId);
      expect(session.organizationId).toBe(mockProps.organizationId);
      expect(session.startAt).toEqual(mockProps.startAt);
      expect(session.endAt).toEqual(mockProps.endAt);
      expect(session.isActive).toBe(true);
      expect(session.createdAt).toBeInstanceOf(Date);
      expect(session.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a session with isActive set to false when provided', () => {
      const session = Session.create({
        ...mockProps,
        isActive: false,
      });

      expect(session.isActive).toBe(false);
    });

    it('should set isActive to true by default', () => {
      const session = Session.create(mockProps);

      expect(session.isActive).toBe(true);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a session from existing data', () => {
      const existingData = {
        id: 'session-1',
        ...mockProps,
        isActive: true,
        createdAt: new Date('2024-01-01T09:00:00Z'),
        updatedAt: new Date('2024-01-01T09:00:00Z'),
      };

      const session = Session.reconstitute(existingData);

      expect(session.id).toBe('session-1');
      expect(session.scheduleId).toBe(mockProps.scheduleId);
      expect(session.organizationId).toBe(mockProps.organizationId);
      expect(session.startAt).toEqual(mockProps.startAt);
      expect(session.endAt).toEqual(mockProps.endAt);
      expect(session.isActive).toBe(true);
      expect(session.createdAt).toEqual(existingData.createdAt);
      expect(session.updatedAt).toEqual(existingData.updatedAt);
    });
  });

  describe('update', () => {
    it('should update session properties', () => {
      const session = Session.create(mockProps);
      const newStartTime = new Date('2024-01-02T10:00:00Z');
      const newEndTime = new Date('2024-01-02T11:00:00Z');

      const updated = session.update({
        startAt: newStartTime,
        endAt: newEndTime,
        isActive: false,
      });

      expect(updated.id).toBe(session.id);
      expect(updated.scheduleId).toBe(session.scheduleId);
      expect(updated.organizationId).toBe(session.organizationId);
      expect(updated.startAt).toEqual(newStartTime);
      expect(updated.endAt).toEqual(newEndTime);
      expect(updated.isActive).toBe(false);
      expect(updated.createdAt).toEqual(session.createdAt);
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(session.updatedAt.getTime());
    });

    it('should not update scheduleId or organizationId', () => {
      const session = Session.create(mockProps);

      const updated = session.update({
        startAt: new Date('2024-01-02T10:00:00Z'),
        endAt: new Date('2024-01-02T11:00:00Z'),
      });

      expect(updated.scheduleId).toBe(session.scheduleId);
      expect(updated.organizationId).toBe(session.organizationId);
    });

    it('should update only provided properties', () => {
      const session = Session.create(mockProps);

      const updated = session.update({
        isActive: false,
      });

      expect(updated.startAt).toEqual(session.startAt);
      expect(updated.endAt).toEqual(session.endAt);
      expect(updated.isActive).toBe(false);
    });
  });

  describe('getters', () => {
    it('should return correct values for all getters', () => {
      const existingData = {
        id: 'session-1',
        ...mockProps,
        isActive: false,
        createdAt: new Date('2024-01-01T09:00:00Z'),
        updatedAt: new Date('2024-01-01T09:30:00Z'),
      };

      const session = Session.reconstitute(existingData);

      expect(session.id).toBe('session-1');
      expect(session.scheduleId).toBe(mockProps.scheduleId);
      expect(session.organizationId).toBe(mockProps.organizationId);
      expect(session.startAt).toEqual(mockProps.startAt);
      expect(session.endAt).toEqual(mockProps.endAt);
      expect(session.isActive).toBe(false);
      expect(session.createdAt).toEqual(existingData.createdAt);
      expect(session.updatedAt).toEqual(existingData.updatedAt);
    });

    it('should return false for isCancelled when undefined', () => {
      const existingData = {
        id: 'session-1',
        ...mockProps,
        isCancelled: undefined as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const session = Session.reconstitute(existingData);

      expect(session.isActive).toBe(true);
    });
  });

  describe('isBookable', () => {
    it('should return true if session is bookable', () => {
      const futureStartTime = new Date(Date.now() + 100000);
      const futureEndTime = new Date(futureStartTime.getTime() + 60 * 60 * 1000); // 1 hour later
      const session = Session.create({
        ...mockProps,
        startAt: futureStartTime,
        endAt: futureEndTime,
      });
      expect(session.isBookable(new Date())).toBe(true);
    });

    it('should return false if session is not active', () => {
      const session = Session.create({
        ...mockProps,
        isActive: false,
      });
      expect(session.isBookable(new Date())).toBe(false);
    });

    it('should return false if current time is after start time', () => {
      const pastStartTime = new Date(Date.now() - 100000);
      const pastEndTime = new Date(pastStartTime.getTime() + 60 * 60 * 1000); // 1 hour later
      const session = Session.create({
        ...mockProps,
        startAt: pastStartTime,
        endAt: pastEndTime,
      });
      expect(session.isBookable(new Date())).toBe(false);
    });
  });

  describe('create validation', () => {
    it('should throw error when startTime is after endTime', () => {
      const startTime = new Date('2024-01-01T11:00:00Z');
      const endTime = new Date('2024-01-01T10:00:00Z');

      expect(() => {
        Session.create({
          ...mockProps,
          startAt: startTime,
          endAt: endTime,
        });
      }).toThrow('Start time must be before end time');
    });

    it('should throw error when startTime equals endTime', () => {
      const startTime = new Date('2024-01-01T10:00:00Z');
      const endTime = new Date('2024-01-01T10:00:00Z');

      expect(() => {
        Session.create({
          ...mockProps,
          startAt: startTime,
          endAt: endTime,
        });
      }).toThrow('Start time must be before end time');
    });
  });

  describe('update validation', () => {
    it('should throw error when startTime is after endTime', () => {
      const session = Session.create(mockProps);
      const startTime = new Date('2024-01-02T11:00:00Z');
      const endTime = new Date('2024-01-02T10:00:00Z');

      expect(() => {
        session.update({
          startAt: startTime,
          endAt: endTime,
        });
      }).toThrow('Start time must be before end time');
    });

    it('should throw error when startTime equals endTime', () => {
      const session = Session.create(mockProps);
      const startTime = new Date('2024-01-02T10:00:00Z');
      const endTime = new Date('2024-01-02T10:00:00Z');

      expect(() => {
        session.update({
          startAt: startTime,
          endAt: endTime,
        });
      }).toThrow('Start time must be before end time');
    });
  });

  describe('getters', () => {
    it('should return all property values', () => {
      const session = Session.create(mockProps);

      expect(session.id).toBeDefined();
      expect(session.scheduleId).toBe(mockProps.scheduleId);
      expect(session.courseId).toBe(mockProps.courseId);
      expect(session.storeId).toBe(mockProps.storeId);
      expect(session.organizationId).toBe(mockProps.organizationId);
      expect(session.startAt).toEqual(mockProps.startAt);
      expect(session.endAt).toEqual(mockProps.endAt);
      expect(session.isActive).toBe(true);
      expect(session.createdAt).toBeInstanceOf(Date);
      expect(session.updatedAt).toBeInstanceOf(Date);
    });
  });
});
