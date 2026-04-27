import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
} from '../../domain/mail-template/mail-template.repository';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class DeleteMailTemplateUseCase {
  constructor(
    @Inject(MAIL_TEMPLATE_REPOSITORY)
    private readonly mailTemplateRepository: MailTemplateRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, user: UserContext): Promise<void> {
    const mailTemplate = await this.mailTemplateRepository.findById(id);

    if (!mailTemplate || mailTemplate.organizationId !== user.organizationId) {
      throw new NotFoundException('Mail template not found');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);
    if (storeIds.length === 0 || !storeIds.includes(mailTemplate.storeId)) {
      throw new NotFoundException('Mail template not found');
    }

    await this.mailTemplateRepository.delete(id);
  }
}
