import { Course, CreateCourseProps, ReconstituteCourseProps } from './course.entity';

describe('Course Entity', () => {
  const validProps: CreateCourseProps = {
    name: 'Test Course',
    description: 'Test Description',
    storeId: 'store-1',
    capacity: 10,
    duration: 60,
    basePrice: 1000,
    organizationId: 'org-1',
  };

  describe('create', () => {
    it('should create a new course with default values', () => {
      const course = Course.create(validProps);

      expect(course.id).toBeDefined();
      expect(course.name).toBe(validProps.name);
      expect(course.description).toBe(validProps.description);
      expect(course.categoryId).toBeUndefined();
      expect(course.capacity).toBe(validProps.capacity);
      expect(course.duration).toBe(validProps.duration);
      expect(course.basePrice).toBe(validProps.basePrice);
      expect(course.organizationId).toBe(validProps.organizationId);
      expect(course.isActive).toBe(true);
      expect(course.createdAt).toBeInstanceOf(Date);
      expect(course.updatedAt).toBeInstanceOf(Date);
      // Optional fields
      expect(course.requirements).toBeUndefined();
      expect(course.itemsToBring).toBeUndefined();
      expect(course.notes).toBeUndefined();
      expect(course.imageUrl).toBeUndefined();
      expect(course.videoUrl).toBeUndefined();
      expect(course.bookingPageDescription).toBeUndefined();
      expect(course.validStartAt).toBeUndefined();
      expect(course.validEndAt).toBeUndefined();
    });

    it('should create a new course with categoryId', () => {
      const propsWithCategory: CreateCourseProps = {
        ...validProps,
        categoryId: 'cat-1',
      };
      const course = Course.create(propsWithCategory);

      expect(course.categoryId).toBe('cat-1');
    });

    it('should create a new course with all values', () => {
      const allProps: CreateCourseProps = {
        ...validProps,
        categoryId: 'cat-1',
        requirements: 'Req',
        itemsToBring: 'Items',
        notes: 'Notes',
        imageUrl: 'http://image.url',
        videoUrl: 'http://video.url',
        validStartAt: new Date(),
        validEndAt: new Date(),
      };
      const course = Course.create(allProps);

      expect(course.requirements).toBe(allProps.requirements);
      expect(course.itemsToBring).toBe(allProps.itemsToBring);
      expect(course.notes).toBe(allProps.notes);
      expect(course.imageUrl).toBe(allProps.imageUrl);
      expect(course.videoUrl).toBe(allProps.videoUrl);
      expect(course.validStartAt).toBe(allProps.validStartAt);
      expect(course.validEndAt).toBe(allProps.validEndAt);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute an existing course', () => {
      const props: ReconstituteCourseProps = {
        id: 'existing-id',
        ...validProps,
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-02'),
      };

      const course = Course.reconstitute(props);

      expect(course.id).toBe(props.id);
      expect(course.name).toBe(props.name);
      expect(course.isActive).toBe(true);
      expect(course.createdAt).toEqual(props.createdAt);
      expect(course.updatedAt).toEqual(props.updatedAt);
    });
  });

  describe('update', () => {
    it('should update properties and updatedAt', () => {
      const course = Course.create(validProps);
      const oldUpdatedAt = course.updatedAt;

      // Wait a bit to ensure timestamp difference
      jest.useFakeTimers();
      jest.advanceTimersByTime(1000);

      const updateProps = {
        name: 'Updated Name',
        description: 'Updated Description',
        capacity: 20,
      };

      course.update(updateProps);

      expect(course.name).toBe(updateProps.name);
      expect(course.description).toBe(updateProps.description);
      expect(course.capacity).toBe(updateProps.capacity);
      expect(course.updatedAt.getTime()).toBeGreaterThan(oldUpdatedAt.getTime());

      jest.useRealTimers();
    });

    it('should update optional properties', () => {
      const course = Course.create(validProps);

      course.update({
        requirements: 'New Req',
        validStartAt: new Date(),
      });

      expect(course.requirements).toBe('New Req');
      expect(course.validStartAt).toBeInstanceOf(Date);
    });

    it('should throw error when publishStartDate is after publishEndDate', () => {
      const course = Course.create(validProps);
      const startDate = new Date('2024-01-02');
      const endDate = new Date('2024-01-01');

      expect(() => {
        course.update({
          validStartAt: startDate,
          validEndAt: endDate,
        });
      }).toThrow('Valid start date must be before valid end date');
    });
  });

  describe('create validation', () => {
    it('should throw error when publishStartDate is after publishEndDate', () => {
      const props: CreateCourseProps = {
        ...validProps,
        validStartAt: new Date('2024-01-02'),
        validEndAt: new Date('2024-01-01'),
      };

      expect(() => {
        Course.create(props);
      }).toThrow('Valid start date must be before valid end date');
    });

    it('should allow validStartAt equal to validEndAt', () => {
      const date = new Date('2024-01-01');
      const props: CreateCourseProps = {
        ...validProps,
        validStartAt: date,
        validEndAt: date,
      };

      const course = Course.create(props);
      expect(course.validStartAt).toEqual(date);
      expect(course.validEndAt).toEqual(date);
    });
  });

  describe('getters', () => {
    it('should return all property values', () => {
      const props: CreateCourseProps = {
        ...validProps,
        categoryId: 'cat-1',
        requirements: 'Req',
        itemsToBring: 'Items',
        notes: 'Notes',
        imageUrl: 'http://image.url',
        videoUrl: 'http://video.url',
        isActive: false,
        validStartAt: new Date('2024-01-01'),
        validEndAt: new Date('2024-01-02'),
        isCancellable: true,
        cancelHours: 24,
        acceptStartDays: 7,
        acceptHours: 2,
        bookingPageDescription: 'Please read before booking',
        confirmationMailTemplateId: 'template-1',
        cancelMailTemplateId: 'template-2',
      };

      const course = Course.create(props);

      expect(course.id).toBeDefined();
      expect(course.name).toBe(props.name);
      expect(course.description).toBe(props.description);
      expect(course.categoryId).toBe('cat-1');
      expect(course.storeId).toBe(props.storeId);
      expect(course.capacity).toBe(props.capacity);
      expect(course.duration).toBe(props.duration);
      expect(course.basePrice).toBe(props.basePrice);
      expect(course.organizationId).toBe(props.organizationId);
      expect(course.requirements).toBe(props.requirements);
      expect(course.itemsToBring).toBe(props.itemsToBring);
      expect(course.notes).toBe(props.notes);
      expect(course.imageUrl).toBe(props.imageUrl);
      expect(course.videoUrl).toBe(props.videoUrl);
      expect(course.bookingPageDescription).toBe(props.bookingPageDescription);
      expect(course.isActive).toBe(false);
      expect(course.validStartAt).toEqual(props.validStartAt);
      expect(course.validEndAt).toEqual(props.validEndAt);
      expect(course.isCancellable).toBe(true);
      expect(course.cancelHours).toBe(props.cancelHours);
      expect(course.acceptStartDays).toBe(props.acceptStartDays);
      expect(course.acceptHours).toBe(props.acceptHours);
      expect(course.confirmationMailTemplateId).toBe(props.confirmationMailTemplateId);
      expect(course.cancelMailTemplateId).toBe(props.cancelMailTemplateId);
      expect(course.createdAt).toBeInstanceOf(Date);
      expect(course.updatedAt).toBeInstanceOf(Date);
    });

    it('should return false for isCancellable when undefined', () => {
      const course = Course.create(validProps);
      expect(course.isCancellable).toBe(false);
    });

    it('should return default values for show* fields when not set', () => {
      const course = Course.create(validProps);

      expect(course.showName).toBe(true);
      expect(course.showNameKana).toBe(false);
      expect(course.showGender).toBe(false);
      expect(course.showBirthDate).toBe(false);
      expect(course.showPhone).toBe(true);
      expect(course.showNotes).toBe(true);
      expect(course.showReferralSource).toBe(false);
      expect(course.showPurpose).toBe(false);
      expect(course.showParticipantCount).toBe(true);
    });

    it('should return set values for show* fields', () => {
      const course = Course.create({
        ...validProps,
        showName: false,
        showNameKana: true,
        showGender: true,
        showBirthDate: true,
        showPhone: false,
        showNotes: false,
        showReferralSource: true,
        showPurpose: true,
        showParticipantCount: false,
      });

      expect(course.showName).toBe(false);
      expect(course.showNameKana).toBe(true);
      expect(course.showGender).toBe(true);
      expect(course.showBirthDate).toBe(true);
      expect(course.showPhone).toBe(false);
      expect(course.showNotes).toBe(false);
      expect(course.showReferralSource).toBe(true);
      expect(course.showPurpose).toBe(true);
      expect(course.showParticipantCount).toBe(false);
    });
  });
});
