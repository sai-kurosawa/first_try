import { Module } from '@nestjs/common';
import { HolidayController } from '@presentation/rest/holiday.controller';
import { CreateHolidayUseCase } from '@application/holiday/create-holiday.usecase';
import { GetHolidaysUseCase } from '@application/holiday/get-holidays.usecase';
import { GetHolidayUseCase } from '@application/holiday/get-holiday.usecase';
import { UpdateHolidayUseCase } from '@application/holiday/update-holiday.usecase';
import { DeleteHolidayUseCase } from '@application/holiday/delete-holiday.usecase';
import { HolidayRepositoryImpl } from '@infrastructure/persistence/holiday.repository.impl';
import { OrganizationRepositoryImpl } from '@infrastructure/persistence/organization.repository.impl';
import { StoreRepositoryImpl } from '@infrastructure/persistence/store.repository.impl';
import { HOLIDAY_REPOSITORY } from '@domain/holiday/holiday.repository';
import { ORGANIZATION_REPOSITORY } from '@domain/organization/organization.repository';
import { STORE_REPOSITORY } from '@domain/store/store.repository';
import { OrganizationGuard } from '@infrastructure/auth/organization.guard';
import { StoreAccessServiceImpl } from '@infrastructure/auth/store-access.service';
import { STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { AuthModule } from './auth.module';

@Module({
  imports: [AuthModule],
  controllers: [HolidayController],
  providers: [
    OrganizationGuard,
    {
      provide: STORE_ACCESS_SERVICE,
      useClass: StoreAccessServiceImpl,
    },
    {
      provide: HOLIDAY_REPOSITORY,
      useClass: HolidayRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
    },
    CreateHolidayUseCase,
    GetHolidaysUseCase,
    GetHolidayUseCase,
    UpdateHolidayUseCase,
    DeleteHolidayUseCase,
  ],
})
export class HolidayModule {}
