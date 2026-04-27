import { Module } from '@nestjs/common';
import { CourseController } from './presentation/rest/course.controller';
import { CreateCourseUseCase } from './application/course/create-course.usecase';
import { UpdateCourseUseCase } from './application/course/update-course.usecase';
import { DeleteCourseUseCase } from './application/course/delete-course.usecase';
import { GetCourseUseCase } from './application/course/get-course.usecase';
import { GetCoursesUseCase } from './application/course/get-courses.usecase';
import { CourseRepositoryImpl } from './infrastructure/persistence/course.repository.impl';
import { COURSE_REPOSITORY } from './domain/course/course.repository';
import { OrganizationRepositoryImpl } from './infrastructure/persistence/organization.repository.impl';
import { ORGANIZATION_REPOSITORY } from './domain/organization/organization.repository';
import { CATEGORY_REPOSITORY } from './domain/category/category.repository';
import { CategoryRepositoryImpl } from './infrastructure/persistence/category.repository.impl';
import { STORE_REPOSITORY } from './domain/store/store.repository';
import { StoreRepositoryImpl } from './infrastructure/persistence/store.repository.impl';
import { OrganizationGuard } from './infrastructure/auth/organization.guard';
import { StoreAccessServiceImpl } from './infrastructure/auth/store-access.service';
import { STORE_ACCESS_SERVICE } from './application/common/store-access.service';
import { SCHEDULE_REPOSITORY } from './domain/schedule/schedule.repository';
import { ScheduleRepositoryImpl } from './infrastructure/persistence/schedule.repository.impl';
import { SESSION_REPOSITORY } from './domain/session/session.repository';
import { SessionRepositoryImpl } from './infrastructure/persistence/session.repository.impl';
import { RESERVATION_REPOSITORY } from './domain/reservation/reservation.repository';
import { ReservationRepositoryImpl } from './infrastructure/persistence/reservation.repository.impl';
import { HOLIDAY_REPOSITORY } from './domain/holiday/holiday.repository';
import { HolidayRepositoryImpl } from './infrastructure/persistence/holiday.repository.impl';
import { SessionFactory } from './domain/session/session.factory';

@Module({
  controllers: [CourseController],
  providers: [
    OrganizationGuard,
    {
      provide: STORE_ACCESS_SERVICE,
      useClass: StoreAccessServiceImpl,
    },
    CreateCourseUseCase,
    UpdateCourseUseCase,
    DeleteCourseUseCase,
    GetCourseUseCase,
    GetCoursesUseCase,
    {
      provide: COURSE_REPOSITORY,
      useClass: CourseRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: CATEGORY_REPOSITORY,
      useClass: CategoryRepositoryImpl,
    },
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
    },
    {
      provide: SCHEDULE_REPOSITORY,
      useClass: ScheduleRepositoryImpl,
    },
    {
      provide: SESSION_REPOSITORY,
      useClass: SessionRepositoryImpl,
    },
    {
      provide: RESERVATION_REPOSITORY,
      useClass: ReservationRepositoryImpl,
    },
    {
      provide: HOLIDAY_REPOSITORY,
      useClass: HolidayRepositoryImpl,
    },
    SessionFactory,
  ],
})
export class CourseModule {}
