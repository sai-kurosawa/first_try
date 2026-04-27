import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { MAIL_SERVICE, MailService } from '../../domain/mail/mail.service';
import { STORE_ACCESS_SERVICE, StoreAccessService } from '../common/store-access.service';
import { UserContext } from '../common/user-context';
import { SendTestMailDto } from './dto/mail-template.dto';

const DUMMY_VARIABLES: Record<string, string> = {
  customerName: '山田 太郎',
  customerNameKana: 'ヤマダ タロウ',
  customerEmail: 'yamada@example.com',
  customerPhone: '090-1234-5678',
  customerGender: '男性',
  customerBirthDate: '1990年01月15日',
  customerAge: '36歳',
  referralSource: 'ホームページ',
  referralSourceOther: '',
  purpose: '体験',
  purposeOther: '',
  reservationId: 'TEST-00000000',
  participantCount: '1',
  confirmationCode: 'TEST1234',
  confirmationUrl: '(テスト送信のためURLは無効です)',
  reservationNotes: 'テスト送信の備考サンプル',
  isOptIn: '受け取る',
  selectedOptions: '',
  reservationDate: '2026年03月15日(日)',
  startTime: '10:00',
  endTime: '11:00',
  courseName: 'サンプルコース',
  requirements: '特になし',
  itemsToBring: '特になし',
  courseNotes: 'テスト送信用のコース備考サンプル',
};

@Injectable()
export class SendTestMailUseCase {
  private readonly logger = new Logger(SendTestMailUseCase.name);

  constructor(
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(MAIL_SERVICE)
    private readonly mailService: MailService,
  ) {}

  async execute(dto: SendTestMailDto, user: UserContext): Promise<void> {
    await this.storeAccessService.validateStoreAccess(user, dto.storeId);

    const store = await this.storeRepository.findById(dto.storeId);
    if (!store) {
      throw new NotFoundException('Store not found');
    }

    const organization = await this.organizationRepository.findById(user.organizationId);

    const variables: Record<string, string> = {
      ...DUMMY_VARIABLES,
      storeName: store.name,
      storeAddress: store.address || '',
      storePhone: store.phone || '',
      orgName: organization?.name || '',
    };

    let title = dto.titleTemplate;
    let body = dto.bodyTemplate;

    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      title = title.replace(regex, value);
      body = body.replace(regex, value);
    }

    await this.mailService.sendWithTemplate(dto.recipientEmail, title, body, {
      fromName: store.name,
    });

    this.logger.log(`Test mail sent to ${dto.recipientEmail} for store ${store.id}`);
  }
}
