import { Module } from '@nestjs/common';
import { SessionRepositoryImpl } from './infrastructure/persistence/session.repository.impl';
import { ScheduleRepositoryImpl } from './infrastructure/persistence/schedule.repository.impl';
import { OrganizationRepositoryImpl } from './infrastructure/persistence/organization.repository.impl';
import { CreateSessionUseCase } from './application/session/create-session.usecase';
import { UpdateSessionUseCase } from './application/session/update-session.usecase';
import { DeleteSessionUseCase } from './application/session/delete-session.usecase';
import { GetSessionUseCase } from './application/session/get-session.usecase';
import { GetSessionsUseCase } from './application/session/get-sessions.usecase';
import { SessionController } from './presentation/rest/session.controller';
import { ORGANIZATION_REPOSITORY } from './domain/organization/organization.repository';
import { SESSION_REPOSITORY } from './domain/session/session.repository';
import { SCHEDULE_REPOSITORY } from './domain/schedule/schedule.repository';
import { OrganizationGuard } from './infrastructure/auth/organization.guard';
import { StoreAccessServiceImpl } from './infrastructure/auth/store-access.service';
import { STORE_ACCESS_SERVICE } from './application/common/store-access.service';
import { STORE_REPOSITORY } from './domain/store/store.repository';
import { StoreRepositoryImpl } from './infrastructure/persistence/store.repository.impl';

@Module({
  controllers: [SessionController],
  providers: [
    OrganizationGuard,
    {
      provide: STORE_ACCESS_SERVICE,
      useClass: StoreAccessServiceImpl,
    },
    CreateSessionUseCase,
    UpdateSessionUseCase,
    DeleteSessionUseCase,
    GetSessionUseCase,
    GetSessionsUseCase,
    {
      provide: SESSION_REPOSITORY,
      useClass: SessionRepositoryImpl,
    },
    {
      provide: SCHEDULE_REPOSITORY,
      useClass: ScheduleRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
    },
  ],
  exports: [SESSION_REPOSITORY],
})
export class SessionModule {}
