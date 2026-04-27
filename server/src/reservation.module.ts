import { Module } from '@nestjs/common';
import { ReservationRepositoryImpl } from './infrastructure/persistence/reservation.repository.impl';
import { OrganizationRepositoryImpl } from './infrastructure/persistence/organization.repository.impl';
import { CourseRepositoryImpl } from './infrastructure/persistence/course.repository.impl';
import { CustomerRepositoryImpl } from './infrastructure/persistence/customer.repository.impl';
import { StoreRepositoryImpl } from './infrastructure/persistence/store.repository.impl';
import { MailTemplateRepositoryImpl } from './infrastructure/persistence/mail-template.repository.impl';
import { ReservationEmailHistoryRepositoryImpl } from './infrastructure/persistence/reservation-email-history.repository.impl';
import { ReservationMemoRepositoryImpl } from './infrastructure/persistence/reservation-memo.repository.impl';
import { CreateReservationUseCase } from './application/reservation/create-reservation.usecase';
import { UpdateReservationUseCase } from './application/reservation/update-reservation.usecase';
import { UpdateReservationStatusUseCase } from './application/reservation/update-reservation-status.usecase';
import { DeleteReservationUseCase } from './application/reservation/delete-reservation.usecase';
import { GetReservationUseCase } from './application/reservation/get-reservation.usecase';
import { GetReservationsUseCase } from './application/reservation/get-reservations.usecase';
import { SendReservationEmailUseCase } from './application/reservation/send-reservation-email.usecase';
import { GetMailTemplatePreviewUseCase } from './application/reservation/get-mail-template-preview.usecase';
import { UpdateCustomerStatusUseCase } from './application/customer/update-customer-status.usecase';
import { CreateReservationMemoUseCase } from './application/reservation-memo/create-reservation-memo.usecase';
import { GetReservationMemosUseCase } from './application/reservation-memo/get-reservation-memos.usecase';
import { UpdateReservationMemoUseCase } from './application/reservation-memo/update-reservation-memo.usecase';
import { DeleteReservationMemoUseCase } from './application/reservation-memo/delete-reservation-memo.usecase';
import { ReservationController } from './presentation/rest/reservation.controller';
import { ReservationDomainService } from './domain/reservation/reservation-domain.service';
import { RESERVATION_REPOSITORY } from './domain/reservation/reservation.repository';
import { ORGANIZATION_REPOSITORY } from './domain/organization/organization.repository';
import { COURSE_REPOSITORY } from './domain/course/course.repository';
import { CUSTOMER_REPOSITORY } from './domain/customer/customer.repository';
import { STORE_REPOSITORY } from './domain/store/store.repository';
import { MAIL_TEMPLATE_REPOSITORY } from './domain/mail-template/mail-template.repository';
import { RESERVATION_EMAIL_HISTORY_REPOSITORY } from './domain/reservation-email-history/reservation-email-history.repository';
import { RESERVATION_MEMO_REPOSITORY } from './domain/reservation-memo/reservation-memo.repository';
import { MAIL_SERVICE } from './domain/mail/mail.service';
import { MailServiceImpl } from './infrastructure/mail/mail.service.impl';
import { OrganizationGuard } from './infrastructure/auth/organization.guard';
import { StoreAccessServiceImpl } from './infrastructure/auth/store-access.service';
import { STORE_ACCESS_SERVICE } from './application/common/store-access.service';

import { SessionModule } from './session.module';

@Module({
  imports: [SessionModule],
  controllers: [ReservationController],
  providers: [
    OrganizationGuard,
    {
      provide: STORE_ACCESS_SERVICE,
      useClass: StoreAccessServiceImpl,
    },
    CreateReservationUseCase,
    UpdateReservationUseCase,
    UpdateReservationStatusUseCase,
    DeleteReservationUseCase,
    GetReservationUseCase,
    GetReservationsUseCase,
    SendReservationEmailUseCase,
    GetMailTemplatePreviewUseCase,
    UpdateCustomerStatusUseCase,
    CreateReservationMemoUseCase,
    GetReservationMemosUseCase,
    UpdateReservationMemoUseCase,
    DeleteReservationMemoUseCase,
    ReservationDomainService,
    {
      provide: RESERVATION_REPOSITORY,
      useClass: ReservationRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: COURSE_REPOSITORY,
      useClass: CourseRepositoryImpl,
    },
    {
      provide: CUSTOMER_REPOSITORY,
      useClass: CustomerRepositoryImpl,
    },
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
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
      provide: RESERVATION_MEMO_REPOSITORY,
      useClass: ReservationMemoRepositoryImpl,
    },
    {
      provide: MAIL_SERVICE,
      useClass: MailServiceImpl,
    },
  ],
  exports: [],
})
export class ReservationModule {}
