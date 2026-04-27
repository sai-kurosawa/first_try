import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
  MailTemplateFilter,
} from '../../domain/mail-template/mail-template.repository';
import { MailTemplateResponseDto } from './dto/mail-template.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetMailTemplatesUseCase {
  constructor(
    @Inject(MAIL_TEMPLATE_REPOSITORY)
    private readonly mailTemplateRepository: MailTemplateRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    storeId: string,
    user: UserContext,
    params?: {
      skip?: number;
      take?: number;
      filter?: MailTemplateFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<{ items: MailTemplateResponseDto[]; total: number }> {
    // storeIdの検証: ユーザーがアクセス可能なstoreIdか確認
    const effectiveStoreIds = await this.storeAccessService.getEffectiveStoreIds(user);
    if (storeId && (effectiveStoreIds.length === 0 || !effectiveStoreIds.includes(storeId))) {
      throw new ForbiddenException('Store not accessible');
    }

    const [mailTemplates, total] = await this.mailTemplateRepository.findAllByStoreId(
      storeId,
      params,
    );

    return {
      items: mailTemplates.map(
        (mailTemplate) =>
          new MailTemplateResponseDto({
            id: mailTemplate.id,
            name: mailTemplate.name,
            titleTemplate: mailTemplate.titleTemplate,
            bodyTemplate: mailTemplate.bodyTemplate,
            organizationId: mailTemplate.organizationId,
            storeId: mailTemplate.storeId,
            isActive: mailTemplate.isActive,
            createdAt: mailTemplate.createdAt,
            updatedAt: mailTemplate.updatedAt,
          }),
      ),
      total,
    };
  }
}
