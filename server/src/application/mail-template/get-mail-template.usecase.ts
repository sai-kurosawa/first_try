import {
  Inject,
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
} from '../../domain/mail-template/mail-template.repository';
import { MailTemplateResponseDto } from './dto/mail-template.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetMailTemplateUseCase {
  constructor(
    @Inject(MAIL_TEMPLATE_REPOSITORY)
    private readonly mailTemplateRepository: MailTemplateRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, storeId: string, user: UserContext): Promise<MailTemplateResponseDto> {
    if (!storeId) {
      throw new BadRequestException('Store ID is required');
    }

    // storeIdの検証: ユーザーがアクセス可能なstoreIdか確認
    const effectiveStoreIds = await this.storeAccessService.getEffectiveStoreIds(user);
    if (storeId && (effectiveStoreIds.length === 0 || !effectiveStoreIds.includes(storeId))) {
      throw new ForbiddenException('Store not accessible');
    }

    const mailTemplate = await this.mailTemplateRepository.findById(id);

    if (!mailTemplate || mailTemplate.storeId !== storeId) {
      throw new NotFoundException('Mail template not found');
    }

    return new MailTemplateResponseDto({
      id: mailTemplate.id,
      name: mailTemplate.name,
      titleTemplate: mailTemplate.titleTemplate,
      bodyTemplate: mailTemplate.bodyTemplate,
      organizationId: mailTemplate.organizationId,
      storeId: mailTemplate.storeId,
      isActive: mailTemplate.isActive,
      createdAt: mailTemplate.createdAt,
      updatedAt: mailTemplate.updatedAt,
    });
  }
}
