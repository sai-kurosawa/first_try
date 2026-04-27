import { Module } from '@nestjs/common';
import { MailTemplateRepositoryImpl } from './infrastructure/persistence/mail-template.repository.impl';
import { OrganizationRepositoryImpl } from './infrastructure/persistence/organization.repository.impl';
import { CreateMailTemplateUseCase } from './application/mail-template/create-mail-template.usecase';
import { UpdateMailTemplateUseCase } from './application/mail-template/update-mail-template.usecase';
import { DeleteMailTemplateUseCase } from './application/mail-template/delete-mail-template.usecase';
import { GetMailTemplateUseCase } from './application/mail-template/get-mail-template.usecase';
import { GetMailTemplatesUseCase } from './application/mail-template/get-mail-templates.usecase';
import { SendTestMailUseCase } from './application/mail-template/send-test-mail.usecase';
import { MailTemplateController } from './presentation/rest/mail-template.controller';
import { MAIL_TEMPLATE_REPOSITORY } from './domain/mail-template/mail-template.repository';
import { ORGANIZATION_REPOSITORY } from './domain/organization/organization.repository';
import { STORE_REPOSITORY } from './domain/store/store.repository';
import { MAIL_SERVICE } from './domain/mail/mail.service';
import { MailServiceImpl } from './infrastructure/mail/mail.service.impl';
import { OrganizationGuard } from './infrastructure/auth/organization.guard';
import { StoreAccessServiceImpl } from './infrastructure/auth/store-access.service';
import { STORE_ACCESS_SERVICE } from './application/common/store-access.service';
import { StoreRepositoryImpl } from './infrastructure/persistence/store.repository.impl';

@Module({
  controllers: [MailTemplateController],
  providers: [
    OrganizationGuard,
    {
      provide: STORE_ACCESS_SERVICE,
      useClass: StoreAccessServiceImpl,
    },
    CreateMailTemplateUseCase,
    UpdateMailTemplateUseCase,
    DeleteMailTemplateUseCase,
    GetMailTemplateUseCase,
    GetMailTemplatesUseCase,
    SendTestMailUseCase,
    {
      provide: MAIL_TEMPLATE_REPOSITORY,
      useClass: MailTemplateRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
    },
    {
      provide: MAIL_SERVICE,
      useClass: MailServiceImpl,
    },
  ],
  exports: [],
})
export class MailTemplateModule {}
