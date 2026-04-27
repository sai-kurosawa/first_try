import { Module } from '@nestjs/common';
import { StoreRepositoryImpl } from './infrastructure/persistence/store.repository.impl';
import { OrganizationRepositoryImpl } from './infrastructure/persistence/organization.repository.impl';
import { HolidayRepositoryImpl } from './infrastructure/persistence/holiday.repository.impl';
import { MailTemplateRepositoryImpl } from './infrastructure/persistence/mail-template.repository.impl';
import { CreateStoreUseCase } from './application/store/create-store.usecase';
import { UpdateStoreUseCase } from './application/store/update-store.usecase';
import { UpdateStoreInfoUseCase } from './application/store/update-store-info.usecase';
import { DeleteStoreUseCase } from './application/store/delete-store.usecase';
import { GetStoreUseCase } from './application/store/get-store.usecase';
import { GetStoresUseCase } from './application/store/get-stores.usecase';
import { InitializeStoreDataUseCase } from './application/store/initialize-store-data.usecase';
import { StoreController } from './presentation/rest/store.controller';
import { STORE_REPOSITORY } from './domain/store/store.repository';
import { ORGANIZATION_REPOSITORY } from './domain/organization/organization.repository';
import { HOLIDAY_REPOSITORY } from './domain/holiday/holiday.repository';
import { MAIL_TEMPLATE_REPOSITORY } from './domain/mail-template/mail-template.repository';
import { OrganizationGuard } from './infrastructure/auth/organization.guard';

@Module({
  controllers: [StoreController],
  providers: [
    OrganizationGuard,
    CreateStoreUseCase,
    UpdateStoreUseCase,
    UpdateStoreInfoUseCase,
    DeleteStoreUseCase,
    GetStoreUseCase,
    GetStoresUseCase,
    InitializeStoreDataUseCase,
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: HOLIDAY_REPOSITORY,
      useClass: HolidayRepositoryImpl,
    },
    {
      provide: MAIL_TEMPLATE_REPOSITORY,
      useClass: MailTemplateRepositoryImpl,
    },
  ],
  exports: [],
})
export class StoreModule {}
