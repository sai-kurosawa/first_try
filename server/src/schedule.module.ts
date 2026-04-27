import { Module } from '@nestjs/common';
import { ScheduleRepositoryImpl } from './infrastructure/persistence/schedule.repository.impl';
import { OrganizationRepositoryImpl } from './infrastructure/persistence/organization.repository.impl';
import { SessionRepositoryImpl } from './infrastructure/persistence/session.repository.impl';
import { CourseRepositoryImpl } from './infrastructure/persistence/course.repository.impl';
import { ReservationRepositoryImpl } from './infrastructure/persistence/reservation.repository.impl';
import { CreateScheduleUseCase } from './application/schedule/create-schedule.usecase';
import { UpdateScheduleUseCase } from './application/schedule/update-schedule.usecase';
import { DeleteScheduleUseCase } from './application/schedule/delete-schedule.usecase';
import { GetScheduleUseCase } from './application/schedule/get-schedule.usecase';
import { GetSchedulesUseCase } from './application/schedule/get-schedules.usecase';
import { ScheduleController } from './presentation/rest/schedule.controller';
import { ORGANIZATION_REPOSITORY } from './domain/organization/organization.repository';
import { SCHEDULE_REPOSITORY } from './domain/schedule/schedule.repository';
import { SESSION_REPOSITORY } from './domain/session/session.repository';
import { COURSE_REPOSITORY } from './domain/course/course.repository';
import { RESERVATION_REPOSITORY } from './domain/reservation/reservation.repository';
import { SessionFactory } from './domain/session/session.factory';
import { OrganizationGuard } from './infrastructure/auth/organization.guard';
import { StoreAccessServiceImpl } from './infrastructure/auth/store-access.service';
import { STORE_ACCESS_SERVICE } from './application/common/store-access.service';
import { STORE_REPOSITORY } from './domain/store/store.repository';
import { StoreRepositoryImpl } from './infrastructure/persistence/store.repository.impl';
import { HOLIDAY_REPOSITORY } from './domain/holiday/holiday.repository';
import { HolidayRepositoryImpl } from './infrastructure/persistence/holiday.repository.impl';

@Module({
  controllers: [ScheduleController],
  providers: [
    OrganizationGuard,
    {
      provide: STORE_ACCESS_SERVICE,
      useClass: StoreAccessServiceImpl,
    },
    CreateScheduleUseCase,
    UpdateScheduleUseCase,
    DeleteScheduleUseCase,
    GetScheduleUseCase,
    GetSchedulesUseCase,
    SessionFactory,
    {
      provide: SCHEDULE_REPOSITORY,
      useClass: ScheduleRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: SESSION_REPOSITORY,
      useClass: SessionRepositoryImpl,
    },
    {
      provide: COURSE_REPOSITORY,
      useClass: CourseRepositoryImpl,
    },
    {
      provide: RESERVATION_REPOSITORY,
      useClass: ReservationRepositoryImpl,
    },
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
    },
    {
      provide: HOLIDAY_REPOSITORY,
      useClass: HolidayRepositoryImpl,
    },
  ],
})
export class ScheduleModule {}
