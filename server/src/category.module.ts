import { Module } from '@nestjs/common';
import { CategoryController } from '@presentation/rest/category.controller';
import { CreateCategoryUseCase } from '@application/category/create-category.usecase';
import { GetCategoriesUseCase } from '@application/category/get-categories.usecase';
import { GetCategoryUseCase } from '@application/category/get-category.usecase';
import { UpdateCategoryUseCase } from '@application/category/update-category.usecase';
import { DeleteCategoryUseCase } from '@application/category/delete-category.usecase';
import { CategoryRepositoryImpl } from '@infrastructure/persistence/category.repository.impl';
import { OrganizationRepositoryImpl } from '@infrastructure/persistence/organization.repository.impl';
import { StoreRepositoryImpl } from '@infrastructure/persistence/store.repository.impl';
import { CATEGORY_REPOSITORY } from '@domain/category/category.repository';
import { ORGANIZATION_REPOSITORY } from '@domain/organization/organization.repository';
import { STORE_REPOSITORY } from '@domain/store/store.repository';
import { OrganizationGuard } from '@infrastructure/auth/organization.guard';
import { StoreAccessServiceImpl } from '@infrastructure/auth/store-access.service';
import { STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { AuthModule } from './auth.module';

@Module({
  imports: [AuthModule],
  controllers: [CategoryController],
  providers: [
    OrganizationGuard,
    {
      provide: STORE_ACCESS_SERVICE,
      useClass: StoreAccessServiceImpl,
    },
    {
      provide: CATEGORY_REPOSITORY,
      useClass: CategoryRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
    },
    CreateCategoryUseCase,
    GetCategoriesUseCase,
    GetCategoryUseCase,
    UpdateCategoryUseCase,
    DeleteCategoryUseCase,
  ],
})
export class CategoryModule {}
