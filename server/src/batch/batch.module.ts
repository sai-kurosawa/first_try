import { Module } from '@nestjs/common';
import { PrismaModule } from '../infrastructure/persistence/prisma.module';
import { SendReminderMailBatchService } from './send-reminder-mail-batch.service';
import { CreateSessionBatchService } from './create-session-batch.service';
import { CleanupUnusedFilesBatchService } from './cleanup-unused-files-batch.service';
import { CompletePastReservationsBatchService } from './complete-past-reservations-batch.service';
import { SeedHolidayBatchService } from './seed-holiday-batch.service';
import { SeedMailTemplateBatchService } from './seed-mail-template-batch.service';
import { MailServiceImpl } from '../infrastructure/mail/mail.service.impl';
import { ReservationEmailHistoryRepositoryImpl } from '../infrastructure/persistence/reservation-email-history.repository.impl';
import { ScheduleRepositoryImpl } from '../infrastructure/persistence/schedule.repository.impl';
import { SessionRepositoryImpl } from '../infrastructure/persistence/session.repository.impl';
import { CourseRepositoryImpl } from '../infrastructure/persistence/course.repository.impl';
import { SessionFactory } from '../domain/session/session.factory';
import { MAIL_SERVICE } from '../domain/mail/mail.service';
import { RESERVATION_EMAIL_HISTORY_REPOSITORY } from '../domain/reservation-email-history/reservation-email-history.repository';
import { SCHEDULE_REPOSITORY } from '../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY } from '../domain/session/session.repository';
import { COURSE_REPOSITORY } from '../domain/course/course.repository';
import { HOLIDAY_REPOSITORY } from '../domain/holiday/holiday.repository';
import { HolidayRepositoryImpl } from '../infrastructure/persistence/holiday.repository.impl';

@Module({
  imports: [PrismaModule],
  providers: [
    SendReminderMailBatchService,
    CreateSessionBatchService,
    CleanupUnusedFilesBatchService,
    CompletePastReservationsBatchService,
    SeedHolidayBatchService,
    SeedMailTemplateBatchService,
    SessionFactory,
    {
      provide: MAIL_SERVICE,
      useClass: MailServiceImpl,
    },
    {
      provide: RESERVATION_EMAIL_HISTORY_REPOSITORY,
      useClass: ReservationEmailHistoryRepositoryImpl,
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
      provide: COURSE_REPOSITORY,
      useClass: CourseRepositoryImpl,
    },
    {
      provide: HOLIDAY_REPOSITORY,
      useClass: HolidayRepositoryImpl,
    },
  ],
  exports: [
    SendReminderMailBatchService,
    CreateSessionBatchService,
    CleanupUnusedFilesBatchService,
    CompletePastReservationsBatchService,
    SeedHolidayBatchService,
    SeedMailTemplateBatchService,
  ],
})
export class BatchModule {}
