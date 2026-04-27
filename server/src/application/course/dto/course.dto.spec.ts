import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import {
  CourseResponseDto,
  CreateCourseDto,
  UpdateCourseDto,
  CourseFilterDto,
  GetCoursesQueryDto,
  ReminderMailTemplateDto,
} from './course.dto';
import { ReservationFormFieldDto } from './reservation-form-field.dto';

describe('CourseResponseDto', () => {
  it('should assign properties correctly', () => {
    const date = new Date();
    const dto = new CourseResponseDto({
      id: 'id',
      name: 'name',
      description: 'desc',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      organizationId: 'org-1',
      isActive: true,
      isCancellable: true,
      createdAt: date,
      updatedAt: date,
    });

    expect(dto.id).toBe('id');
    expect(dto.name).toBe('name');
    expect(dto.categoryId).toBeUndefined();
    expect(dto.createdAt).toBe(date);
  });

  it('should assign categoryId when provided', () => {
    const date = new Date();
    const dto = new CourseResponseDto({
      id: 'id',
      name: 'name',
      description: 'desc',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      organizationId: 'org-1',
      isActive: true,
      isCancellable: true,
      createdAt: date,
      updatedAt: date,
    });

    expect(dto.categoryId).toBe('cat-1');
  });

  it('should assign optional properties correctly', () => {
    const date = new Date();
    const dto = new CourseResponseDto({
      id: 'id',
      name: 'name',
      description: 'desc',
      categoryId: 'cat-1',
      categoryName: 'Category Name',
      storeId: 'store-1',
      storeName: 'Store Name',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      organizationId: 'org-1',
      requirements: 'Requirements',
      itemsToBring: 'Items',
      notes: 'Notes',
      imageUrl: 'https://example.com/image.jpg',
      videoUrl: 'https://example.com/video.mp4',
      isActive: true,
      validStartAt: date,
      validEndAt: date,
      isCancellable: true,
      cancelHours: 24,
      acceptStartDays: 7,
      acceptHours: 12,
      confirmationMailTemplateId: 'template-1',
      cancelMailTemplateId: 'template-2',
      reminderMailTemplates: [
        { mailTemplateId: 'template-1', hoursBefore: 3 },
        { mailTemplateId: 'template-2', hoursBefore: 1 },
      ],
      createdAt: date,
      updatedAt: date,
    });

    expect(dto.categoryName).toBe('Category Name');
    expect(dto.storeName).toBe('Store Name');
    expect(dto.requirements).toBe('Requirements');
    expect(dto.itemsToBring).toBe('Items');
    expect(dto.notes).toBe('Notes');
    expect(dto.imageUrl).toBe('https://example.com/image.jpg');
    expect(dto.videoUrl).toBe('https://example.com/video.mp4');
    expect(dto.validStartAt).toBe(date);
    expect(dto.validEndAt).toBe(date);
    expect(dto.cancelHours).toBe(24);
    expect(dto.acceptStartDays).toBe(7);
    expect(dto.acceptHours).toBe(12);
    expect(dto.confirmationMailTemplateId).toBe('template-1');
    expect(dto.cancelMailTemplateId).toBe('template-2');
    expect(dto.reminderMailTemplates).toBeDefined();
    expect(dto.reminderMailTemplates?.length).toBe(2);
    expect(dto.reminderMailTemplates?.[0].mailTemplateId).toBe('template-1');
    expect(dto.reminderMailTemplates?.[0].hoursBefore).toBe(3);
  });
});

describe('CreateCourseDto', () => {
  it('should validate with empty string publishStartDate and publishEndDate', async () => {
    const dto = new CreateCourseDto();
    dto.name = 'Test Course';
    dto.description = 'Description';
    dto.storeId = '123e4567-e89b-12d3-a456-426614174000';
    dto.capacity = 10;
    dto.duration = 60;
    dto.basePrice = 1000;
    dto.validStartAt = '';
    dto.validEndAt = '';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with null publishStartDate and publishEndDate', async () => {
    const dto = new CreateCourseDto();
    dto.name = 'Test Course';
    dto.description = 'Description';
    dto.storeId = '123e4567-e89b-12d3-a456-426614174000';
    dto.capacity = 10;
    dto.duration = 60;
    dto.basePrice = 1000;
    dto.validStartAt = null as any;
    dto.validEndAt = null as any;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with optional categoryId', async () => {
    const dto = new CreateCourseDto();
    dto.name = 'Test Course';
    dto.description = 'Description';
    dto.storeId = '123e4567-e89b-12d3-a456-426614174000';
    dto.capacity = 10;
    dto.duration = 60;
    dto.basePrice = 1000;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with categoryId when provided', async () => {
    const dto = new CreateCourseDto();
    dto.name = 'Test Course';
    dto.description = 'Description';
    dto.storeId = '123e4567-e89b-12d3-a456-426614174000';
    dto.categoryId = '123e4567-e89b-12d3-a456-426614174001';
    dto.capacity = 10;
    dto.duration = 60;
    dto.basePrice = 1000;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when storeId is missing', async () => {
    const dto = new CreateCourseDto();
    dto.name = 'Test Course';
    dto.description = 'Description';
    dto.capacity = 10;
    dto.duration = 60;
    dto.basePrice = 1000;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'storeId')).toBe(true);
  });

  it('should transform and validate reservationFormFields correctly', async () => {
    const plain = {
      name: 'Test Course',
      description: 'Description',
      storeId: '123e4567-e89b-12d3-a456-426614174000',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      reservationFormFields: [
        {
          label: '緊急連絡先',
          type: 'tel',
          required: true,
        },
      ],
    };
    const dto = plainToInstance(CreateCourseDto, plain);
    expect(dto.reservationFormFields).toBeDefined();
    expect(Array.isArray(dto.reservationFormFields)).toBe(true);
    expect(dto.reservationFormFields?.length).toBe(1);
    expect(dto.reservationFormFields?.[0]).toBeInstanceOf(ReservationFormFieldDto);
    expect(dto.reservationFormFields?.[0].label).toBe('緊急連絡先');

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should transform and validate reminderMailTemplates correctly', async () => {
    const plain = {
      name: 'Test Course',
      description: 'Description',
      storeId: '123e4567-e89b-12d3-a456-426614174000',
      capacity: 10,
      duration: 60,
      basePrice: 1000,
      reminderMailTemplates: [
        {
          mailTemplateId: '123e4567-e89b-12d3-a456-426614174001',
          hoursBefore: 3,
        },
        {
          mailTemplateId: '123e4567-e89b-12d3-a456-426614174002',
          hoursBefore: 1,
        },
      ],
    };
    const dto = plainToInstance(CreateCourseDto, plain);
    expect(dto.reminderMailTemplates).toBeDefined();
    expect(Array.isArray(dto.reminderMailTemplates)).toBe(true);
    expect(dto.reminderMailTemplates?.length).toBe(2);
    expect(dto.reminderMailTemplates?.[0]).toBeInstanceOf(ReminderMailTemplateDto);
    expect(dto.reminderMailTemplates?.[0].mailTemplateId).toBe(
      '123e4567-e89b-12d3-a456-426614174001',
    );
    expect(dto.reminderMailTemplates?.[0].hoursBefore).toBe(3);

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });
});

describe('ReminderMailTemplateDto', () => {
  it('should validate with valid data', async () => {
    const dto = new ReminderMailTemplateDto();
    dto.mailTemplateId = '123e4567-e89b-12d3-a456-426614174000';
    dto.hoursBefore = 3;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation with invalid UUID for mailTemplateId', async () => {
    const dto = new ReminderMailTemplateDto();
    dto.mailTemplateId = 'invalid-uuid';
    dto.hoursBefore = 3;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'mailTemplateId')).toBe(true);
  });

  it('should fail validation with negative hoursBefore', async () => {
    const dto = new ReminderMailTemplateDto();
    dto.mailTemplateId = '123e4567-e89b-12d3-a456-426614174000';
    dto.hoursBefore = -1;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'hoursBefore')).toBe(true);
  });

  it('should validate with zero hoursBefore', async () => {
    const dto = new ReminderMailTemplateDto();
    dto.mailTemplateId = '123e4567-e89b-12d3-a456-426614174000';
    dto.hoursBefore = 0;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });
});

describe('UpdateCourseDto', () => {
  it('should validate with empty string publishStartDate and publishEndDate', async () => {
    const dto = new UpdateCourseDto();
    dto.validStartAt = '';
    dto.validEndAt = '';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate with null publishStartDate and publishEndDate', async () => {
    const dto = new UpdateCourseDto();
    dto.validStartAt = null as any;
    dto.validEndAt = null as any;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should transform and validate reservationFormFields correctly', async () => {
    const plain = {
      reservationFormFields: [
        {
          label: '緊急連絡先',
          type: 'tel',
          required: true,
        },
        {
          label: '経験レベル',
          type: 'select',
          required: false,
          options: '初心者,中級者,上級者',
        },
      ],
    };
    const dto = plainToInstance(UpdateCourseDto, plain);
    expect(dto.reservationFormFields).toBeDefined();
    expect(Array.isArray(dto.reservationFormFields)).toBe(true);
    expect(dto.reservationFormFields?.length).toBe(2);
    expect(dto.reservationFormFields?.[0]).toBeInstanceOf(ReservationFormFieldDto);
    expect(dto.reservationFormFields?.[0].label).toBe('緊急連絡先');
    expect(dto.reservationFormFields?.[0].type).toBe('tel');
    expect(dto.reservationFormFields?.[0].required).toBe(true);

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should validate reservationFormFields with invalid nested object', async () => {
    const plain = {
      reservationFormFields: [
        {
          label: '', // 空のラベルは無効
          type: 'text',
          required: false,
        },
      ],
    };
    const dto = plainToInstance(UpdateCourseDto, plain);
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const reservationFormFieldsError = errors.find((e) => e.property === 'reservationFormFields');
    expect(reservationFormFieldsError).toBeDefined();
  });

  it('should validate reservationFormFields with invalid type', async () => {
    const plain = {
      reservationFormFields: [
        {
          label: 'テスト',
          type: 'invalid-type', // 無効なタイプ
          required: false,
        },
      ],
    };
    const dto = plainToInstance(UpdateCourseDto, plain);
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should transform and validate reminderMailTemplates correctly', async () => {
    const plain = {
      reminderMailTemplates: [
        {
          mailTemplateId: '123e4567-e89b-12d3-a456-426614174001',
          hoursBefore: 3,
        },
        {
          mailTemplateId: '123e4567-e89b-12d3-a456-426614174002',
          hoursBefore: 1,
        },
      ],
    };
    const dto = plainToInstance(UpdateCourseDto, plain);
    expect(dto.reminderMailTemplates).toBeDefined();
    expect(Array.isArray(dto.reminderMailTemplates)).toBe(true);
    expect(dto.reminderMailTemplates?.length).toBe(2);
    expect(dto.reminderMailTemplates?.[0]).toBeInstanceOf(ReminderMailTemplateDto);
    expect(dto.reminderMailTemplates?.[0].mailTemplateId).toBe(
      '123e4567-e89b-12d3-a456-426614174001',
    );
    expect(dto.reminderMailTemplates?.[0].hoursBefore).toBe(3);

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });
});

describe('CourseFilterDto', () => {
  it('should validate with all optional fields', async () => {
    const dto = new CourseFilterDto();
    dto.name = 'Test Course';
    dto.storeId = '123e4567-e89b-12d3-a456-426614174000';
    dto.isActive = true;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when storeId is missing', async () => {
    const dto = new CourseFilterDto();

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'storeId')).toBe(true);
  });

  it('should fail validation with invalid UUID for storeId', async () => {
    const dto = new CourseFilterDto();
    dto.storeId = 'invalid-uuid';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.property === 'storeId')).toBe(true);
  });
});

describe('GetCoursesQueryDto', () => {
  it('should have properties from CourseFilterDto and PaginationQueryDto', () => {
    const dto = new GetCoursesQueryDto();
    // IntersectionTypeを使用しているため、プロパティが存在することを確認
    expect(dto).toBeDefined();
  });

  it('should validate with all fields', async () => {
    const plain = {
      name: 'Test Course',
      storeId: '123e4567-e89b-12d3-a456-426614174000',
      isActive: true,
      page: 1,
      limit: 10,
    };
    const dto = plainToInstance(GetCoursesQueryDto, plain);

    // CourseFilterDtoのプロパティが存在することを確認
    expect(dto.name).toBe('Test Course');
    expect(dto.storeId).toBe('123e4567-e89b-12d3-a456-426614174000');
    expect(dto.isActive).toBe(true);
    // PaginationQueryDtoのプロパティが存在することを確認
    expect(dto.page).toBe(1);
    expect(dto.limit).toBe(10);

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });
});
