import { Test, TestingModule } from '@nestjs/testing';
import { GetCoursesUseCase } from './get-courses.usecase';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { Course } from '../../domain/course/course.entity';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/category/category.repository';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { ForbiddenException } from '@nestjs/common';

describe('GetCoursesUseCase', () => {
  let useCase: GetCoursesUseCase;
  let repository: jest.Mocked<CourseRepository>;
  let categoryRepository: jest.Mocked<CategoryRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const organizationId = 'org-1';
  const existingCourse = Course.reconstitute({
    id: 'course-1',
    name: 'Name',
    description: 'Desc',
    categoryId: 'cat-1',
    storeId: 'store-1',
    capacity: 10,
    duration: 60,
    basePrice: 1000,
    organizationId: organizationId,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const createUserContext = (
    orgId: string,
    storeIds: string[] = ['store-1'],
    isOwner = false,
  ): UserContext => ({
    employeeId: 'emp-1',
    email: 'test@example.com',
    organizationId: orgId,
    storeIds,
    isOwner,
  });

  beforeEach(async () => {
    const mockRepository: Partial<CourseRepository> = {
      findAllByOrganizationId: jest.fn(),
    };
    const mockCategoryRepository: Partial<CategoryRepository> = {
      findById: jest.fn(),
    };
    const mockStoreRepository: Partial<StoreRepository> = {
      findById: jest.fn(),
    };
    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetCoursesUseCase,
        { provide: COURSE_REPOSITORY, useValue: mockRepository },
        { provide: CATEGORY_REPOSITORY, useValue: mockCategoryRepository },
        { provide: STORE_REPOSITORY, useValue: mockStoreRepository },
        { provide: STORE_ACCESS_SERVICE, useValue: mockStoreAccessService },
      ],
    }).compile();

    useCase = module.get<GetCoursesUseCase>(GetCoursesUseCase);
    repository = module.get(COURSE_REPOSITORY);
    categoryRepository = module.get(CATEGORY_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return courses', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    const courseWithNames = Object.assign(existingCourse, {
      categoryName: 'Category Name',
      storeName: 'Store Name',
    });
    repository.findAllByOrganizationId.mockResolvedValue([[courseWithNames], 1]);

    const result = await useCase.execute(user);

    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(result.items[0].id).toBe('course-1');
    expect(result.items[0].categoryName).toBe('Category Name');
    expect(result.items[0].storeName).toBe('Store Name');
  });

  it('should handle optional names being missing', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    const courseWithoutNames = Object.assign(existingCourse, {
      categoryName: undefined,
      storeName: undefined,
    });
    repository.findAllByOrganizationId.mockResolvedValue([[courseWithoutNames], 1]);

    const result = await useCase.execute(user);

    expect(result.items[0].categoryName).toBeUndefined();
    expect(result.items[0].storeName).toBeUndefined();
  });

  it('should filter courses by storeId', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);
    const courseWithNames = Object.assign(existingCourse, {
      categoryName: 'Category Name',
      storeName: 'Store Name',
    });
    repository.findAllByOrganizationId.mockResolvedValue([[courseWithNames], 1]);

    const result = await useCase.execute(user, {
      filter: { storeId: 'store-1' },
    });

    expect(repository.findAllByOrganizationId).toHaveBeenCalledWith(
      organizationId,
      expect.objectContaining({
        filter: expect.objectContaining({
          storeId: 'store-1',
        }),
      }),
    );
    expect(result.items).toHaveLength(1);
  });

  it('should throw ForbiddenException when filterStoreId is not accessible', async () => {
    const user = createUserContext(organizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);

    await expect(
      useCase.execute(user, {
        filter: { storeId: 'store-2' },
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException when effectiveStoreIds is empty', async () => {
    const user = createUserContext(organizationId, []);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(
      useCase.execute(user, {
        filter: { storeId: 'store-1' },
      }),
    ).rejects.toThrow(ForbiddenException);
  });
});
