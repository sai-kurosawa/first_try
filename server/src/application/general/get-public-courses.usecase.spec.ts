import { Test, TestingModule } from '@nestjs/testing';
import { GetPublicCoursesUseCase, GetPublicCourseUseCase } from './get-public-courses.usecase';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { Course } from '../../domain/course/course.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { Store } from '../../domain/store/store.entity';

describe('GetPublicCoursesUseCase', () => {
  let useCase: GetPublicCoursesUseCase;
  let repository: jest.Mocked<CourseRepository>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-1';

  beforeEach(async () => {
    const mockRepository: Partial<CourseRepository> = {
      findAllByOrganizationId: jest.fn(),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCoursesUseCase,
        { provide: COURSE_REPOSITORY, useValue: mockRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicCoursesUseCase>(GetPublicCoursesUseCase);
    repository = module.get(COURSE_REPOSITORY);
  });

  it('should return only published courses', async () => {
    const publishedCourse = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[publishedCourse], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(mockOrganizationId, {
      orderBy: { rank: 'asc' },
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('course-1');
    expect(result[0].name).toBe('ヨガクラス');
  });

  it('should filter out inactive courses', async () => {
    const inactiveCourse = Course.reconstitute({
      id: 'course-2',
      name: '非公開コース',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: mockStoreId,
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: false,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[inactiveCourse], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should return empty array when no published courses', async () => {
    repository.findAllByOrganizationId.mockResolvedValue([[], 0]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should filter out courses with publishStartDate in the future', async () => {
    const futureCourse = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days in future
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[futureCourse], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should filter out courses with publishEndDate in the past', async () => {
    const pastCourse = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days in past
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[pastCourse], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should filter out courses with different storeId', async () => {
    const otherStoreCourse = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-2',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[otherStoreCourse], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(0);
  });

  it('should include courses with null publishStartDate', async () => {
    const courseWithNullStartDate = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: undefined,
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[courseWithNullStartDate], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('course-1');
  });

  it('should include courses with null publishEndDate', async () => {
    const courseWithNullEndDate = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findAllByOrganizationId.mockResolvedValue([[courseWithNullEndDate], 1]);

    const result = await useCase.execute('org-code', 'store-code');

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('course-1');
  });

  it('should throw NotFoundException when organization not found', async () => {
    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCoursesUseCase,
        { provide: COURSE_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: {} as any },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCoursesUseCase>(GetPublicCoursesUseCase);

    await expect(useCaseInstance.execute('non-existent', 'store-code')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const inactiveOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(inactiveOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCoursesUseCase,
        { provide: COURSE_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: {} as any },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCoursesUseCase>(GetPublicCoursesUseCase);

    await expect(useCaseInstance.execute('org-code', 'store-code')).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw NotFoundException when store not found', async () => {
    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(
        Organization.reconstitute({
          id: mockOrganizationId,
          code: 'org-code',
          name: 'Test Org',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCoursesUseCase,
        { provide: COURSE_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCoursesUseCase>(GetPublicCoursesUseCase);

    await expect(useCaseInstance.execute('org-code', 'non-existent')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when store is inactive', async () => {
    const inactiveStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(
        Organization.reconstitute({
          id: mockOrganizationId,
          code: 'org-code',
          name: 'Test Org',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(inactiveStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCoursesUseCase,
        { provide: COURSE_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCoursesUseCase>(GetPublicCoursesUseCase);

    await expect(useCaseInstance.execute('org-code', 'store-code')).rejects.toThrow(
      NotFoundException,
    );
  });
});

describe('GetPublicCourseUseCase', () => {
  let useCase: GetPublicCourseUseCase;
  let repository: jest.Mocked<CourseRepository>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-1';

  beforeEach(async () => {
    const mockRepository: Partial<CourseRepository> = {
      findById: jest.fn(),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCourseUseCase,
        { provide: COURSE_REPOSITORY, useValue: mockRepository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicCourseUseCase>(GetPublicCourseUseCase);
    repository = module.get(COURSE_REPOSITORY);
  });

  it('should return a published course', async () => {
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(course);

    const result = await useCase.execute(course.id, 'org-code', 'store-code');

    expect(result.id).toBe(course.id);
    expect(result.name).toBe('ヨガクラス');
  });

  it('should throw NotFoundException when course not found', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', 'org-code', 'store-code')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when course belongs to different organization', async () => {
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: 'other-org',
      isActive: true,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
      storeId: 'store-1',
    });

    repository.findById.mockResolvedValue(course);

    await expect(useCase.execute(course.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when course is not published', async () => {
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(course);

    await expect(useCase.execute(course.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when publishStartDate is in the future', async () => {
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(course);

    await expect(useCase.execute(course.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when publishEndDate is in the past', async () => {
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(course);

    await expect(useCase.execute(course.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when course belongs to different store', async () => {
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-2',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(course);

    await expect(useCase.execute(course.id, mockOrganizationId, mockStoreId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should return course with null publishStartDate', async () => {
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: undefined,
      validEndAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(course);

    const result = await useCase.execute(course.id, 'org-code', 'store-code');

    expect(result.id).toBe('course-1');
    expect(result.name).toBe('ヨガクラス');
  });

  it('should return course with null publishEndDate', async () => {
    const course = Course.reconstitute({
      id: 'course-1',
      name: 'ヨガクラス',
      description: 'Description',
      categoryId: 'cat-1',
      storeId: 'store-1',
      capacity: 20,
      duration: 60,
      basePrice: 3000,
      organizationId: mockOrganizationId,
      isActive: true,
      validStartAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      validEndAt: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(course);

    const result = await useCase.execute(course.id, 'org-code', 'store-code');

    expect(result.id).toBe('course-1');
    expect(result.name).toBe('ヨガクラス');
  });

  it('should throw NotFoundException when organization not found', async () => {
    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCourseUseCase,
        { provide: COURSE_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: {} as any },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCourseUseCase>(GetPublicCourseUseCase);

    await expect(useCaseInstance.execute('course-1', 'non-existent', 'store-code')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const inactiveOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: 'org-code',
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(inactiveOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCourseUseCase,
        { provide: COURSE_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: {} as any },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCourseUseCase>(GetPublicCourseUseCase);

    await expect(useCaseInstance.execute('course-1', 'org-code', 'store-code')).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw NotFoundException when store not found', async () => {
    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(
        Organization.reconstitute({
          id: mockOrganizationId,
          code: 'org-code',
          name: 'Test Org',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCourseUseCase,
        { provide: COURSE_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCourseUseCase>(GetPublicCourseUseCase);

    await expect(useCaseInstance.execute('course-1', 'org-code', 'non-existent')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw NotFoundException when store is inactive', async () => {
    const inactiveStore = Store.reconstitute({
      id: mockStoreId,
      code: 'store-code',
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(
        Organization.reconstitute({
          id: mockOrganizationId,
          code: 'org-code',
          name: 'Test Org',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(inactiveStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCourseUseCase,
        { provide: COURSE_REPOSITORY, useValue: repository },
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
      ],
    }).compile();

    const useCaseInstance = module.get<GetPublicCourseUseCase>(GetPublicCourseUseCase);

    await expect(useCaseInstance.execute('course-1', 'org-code', 'store-code')).rejects.toThrow(
      NotFoundException,
    );
  });
});
