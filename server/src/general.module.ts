import { Module } from '@nestjs/common';
import { GeneralController } from './presentation/rest/general/general.controller';
import { GeneralStoresController } from './presentation/rest/general/general-stores.controller';
import { GeneralOrganizationController } from './presentation/rest/general/general-organization.controller';
import { GeneralValidateEmailController } from './presentation/rest/general/general-validate-email.controller';

// UseCases
import {
  GetPublicStoresUseCase,
  GetPublicStoreUseCase,
} from './application/general/get-public-stores.usecase';
import {
  GetPublicCoursesUseCase,
  GetPublicCourseUseCase,
} from './application/general/get-public-courses.usecase';
import {
  GetPublicCategoriesUseCase,
  GetPublicCategoryUseCase,
} from './application/general/get-public-categories.usecase';
import { GetPublicSessionsUseCase } from './application/general/get-public-sessions.usecase';
import { GetPublicSessionUseCase } from './application/general/get-public-session.usecase';
import { CreateReservationUseCase } from './application/general/create-reservation.usecase';
import { CreateAccessLogUseCase } from './application/general/create-access-log.usecase';
import { GetReservationByConfirmationCodeUseCase } from './application/general/get-reservation-by-confirmation-code.usecase';
import { CancelReservationUseCase } from './application/general/cancel-reservation.usecase';
import { GetPublicHolidaysUseCase } from './application/general/get-public-holidays.usecase';
import { GetPublicOrganizationUseCase } from './application/general/get-public-organization.usecase';
import { ValidateEmailUseCase } from './application/general/validate-email.usecase';
import { ReservationDomainService } from './domain/reservation/reservation-domain.service';

// Repositories
import { StoreRepositoryImpl } from './infrastructure/persistence/store.repository.impl';
import { CourseRepositoryImpl } from './infrastructure/persistence/course.repository.impl';
import { CategoryRepositoryImpl } from './infrastructure/persistence/category.repository.impl';
import { SessionRepositoryImpl } from './infrastructure/persistence/session.repository.impl';
import { CustomerRepositoryImpl } from './infrastructure/persistence/customer.repository.impl';
import { ReservationRepositoryImpl } from './infrastructure/persistence/reservation.repository.impl';
import { OrganizationRepositoryImpl } from './infrastructure/persistence/organization.repository.impl';
import { AccessLogRepositoryImpl } from './infrastructure/persistence/access-log.repository.impl';
import { HolidayRepositoryImpl } from './infrastructure/persistence/holiday.repository.impl';

// Repository Tokens
import { STORE_REPOSITORY } from './domain/store/store.repository';
import { COURSE_REPOSITORY } from './domain/course/course.repository';
import { CATEGORY_REPOSITORY } from './domain/category/category.repository';
import { SESSION_REPOSITORY } from './domain/session/session.repository';
import { CUSTOMER_REPOSITORY } from './domain/customer/customer.repository';
import { RESERVATION_REPOSITORY } from './domain/reservation/reservation.repository';
import { ORGANIZATION_REPOSITORY } from './domain/organization/organization.repository';
import { ACCESS_LOG_REPOSITORY } from './domain/access-log/access-log.repository';
import { HOLIDAY_REPOSITORY } from './domain/holiday/holiday.repository';
import { MAIL_TEMPLATE_REPOSITORY } from './domain/mail-template/mail-template.repository';
import { RESERVATION_EMAIL_HISTORY_REPOSITORY } from './domain/reservation-email-history/reservation-email-history.repository';
import { MAIL_SERVICE } from './domain/mail/mail.service';
import { MailServiceImpl } from './infrastructure/mail/mail.service.impl';
import { MailTemplateRepositoryImpl } from './infrastructure/persistence/mail-template.repository.impl';
import { ReservationEmailHistoryRepositoryImpl } from './infrastructure/persistence/reservation-email-history.repository.impl';

@Module({
  controllers: [
    GeneralController,
    GeneralStoresController,
    GeneralOrganizationController,
    GeneralValidateEmailController,
  ],
  providers: [
    // UseCases
    GetPublicStoresUseCase,
    GetPublicStoreUseCase,
    GetPublicCoursesUseCase,
    GetPublicCourseUseCase,
    GetPublicCategoriesUseCase,
    GetPublicCategoryUseCase,
    GetPublicHolidaysUseCase,
    GetPublicOrganizationUseCase,
    GetPublicSessionsUseCase,
    GetPublicSessionUseCase,
    CreateReservationUseCase,
    CreateAccessLogUseCase,
    GetReservationByConfirmationCodeUseCase,
    CancelReservationUseCase,
    ValidateEmailUseCase,
    ReservationDomainService,
    // Repositories
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
    },
    {
      provide: COURSE_REPOSITORY,
      useClass: CourseRepositoryImpl,
    },
    {
      provide: CATEGORY_REPOSITORY,
      useClass: CategoryRepositoryImpl,
    },
    {
      provide: SESSION_REPOSITORY,
      useClass: SessionRepositoryImpl,
    },
    {
      provide: CUSTOMER_REPOSITORY,
      useClass: CustomerRepositoryImpl,
    },
    {
      provide: RESERVATION_REPOSITORY,
      useClass: ReservationRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: ACCESS_LOG_REPOSITORY,
      useClass: AccessLogRepositoryImpl,
    },
    {
      provide: HOLIDAY_REPOSITORY,
      useClass: HolidayRepositoryImpl,
    },
    {
      provide: MAIL_TEMPLATE_REPOSITORY,
      useClass: MailTemplateRepositoryImpl,
    },
    {
      provide: RESERVATION_EMAIL_HISTORY_REPOSITORY,
      useClass: ReservationEmailHistoryRepositoryImpl,
    },
    {
      provide: MAIL_SERVICE,
      useClass: MailServiceImpl,
    },
  ],
})
export class GeneralModule {}
