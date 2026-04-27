import { Inject, Injectable, ConflictException, ForbiddenException } from '@nestjs/common';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
} from '../../domain/mail-template/mail-template.repository';
import { MailTemplate } from '../../domain/mail-template/mail-template.entity';
import { CreateMailTemplateDto, MailTemplateResponseDto } from './dto/mail-template.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class CreateMailTemplateUseCase {
  constructor(
    @Inject(MAIL_TEMPLATE_REPOSITORY)
    private readonly mailTemplateRepository: MailTemplateRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(dto: CreateMailTemplateDto, user: UserContext): Promise<MailTemplateResponseDto> {
    // storeIdの検証: ユーザーがアクセス可能なstoreIdか確認
    const effectiveStoreIds = await this.storeAccessService.getEffectiveStoreIds(user);
    if (
      dto.storeId &&
      (effectiveStoreIds.length === 0 || !effectiveStoreIds.includes(dto.storeId))
    ) {
      throw new ForbiddenException('Store not accessible');
    }

    const existingTemplate = await this.mailTemplateRepository.findByNameAndStoreId(
      dto.name,
      dto.storeId,
    );

    if (existingTemplate) {
      throw new ConflictException('Mail template with this name already exists');
    }

    const mailTemplate = MailTemplate.create({
      ...dto,
      organizationId: user.organizationId,
      storeId: dto.storeId,
    });

    await this.mailTemplateRepository.create(mailTemplate);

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
