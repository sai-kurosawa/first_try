import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
} from '../../domain/mail-template/mail-template.repository';
import { UpdateMailTemplateDto, MailTemplateResponseDto } from './dto/mail-template.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class UpdateMailTemplateUseCase {
  constructor(
    @Inject(MAIL_TEMPLATE_REPOSITORY)
    private readonly mailTemplateRepository: MailTemplateRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    id: string,
    dto: UpdateMailTemplateDto,
    user: UserContext,
  ): Promise<MailTemplateResponseDto> {
    const mailTemplate = await this.mailTemplateRepository.findById(id);

    if (!mailTemplate || mailTemplate.organizationId !== user.organizationId) {
      throw new NotFoundException('Mail template not found');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);
    if (storeIds.length === 0 || !storeIds.includes(mailTemplate.storeId)) {
      throw new NotFoundException('Mail template not found');
    }

    if (dto.name && dto.name !== mailTemplate.name) {
      const existingTemplate = await this.mailTemplateRepository.findByNameAndStoreId(
        dto.name,
        mailTemplate.storeId,
      );
      if (existingTemplate) {
        throw new ConflictException('Mail template with this name already exists');
      }
    }

    const updatedMailTemplate = mailTemplate.update(dto);

    await this.mailTemplateRepository.update(updatedMailTemplate);

    return new MailTemplateResponseDto({
      id: updatedMailTemplate.id,
      name: updatedMailTemplate.name,
      titleTemplate: updatedMailTemplate.titleTemplate,
      bodyTemplate: updatedMailTemplate.bodyTemplate,
      organizationId: updatedMailTemplate.organizationId,
      storeId: updatedMailTemplate.storeId,
      isActive: updatedMailTemplate.isActive,
      createdAt: updatedMailTemplate.createdAt,
      updatedAt: updatedMailTemplate.updatedAt,
    });
  }
}
