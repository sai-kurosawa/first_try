import { Inject, Injectable, Logger } from '@nestjs/common';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../../domain/holiday/holiday.repository';
import {
  MAIL_TEMPLATE_REPOSITORY,
  MailTemplateRepository,
} from '../../domain/mail-template/mail-template.repository';
import { Holiday } from '../../domain/holiday/holiday.entity';
import { MailTemplate } from '../../domain/mail-template/mail-template.entity';
import { DEFAULT_JAPANESE_HOLIDAYS, DEFAULT_MAIL_TEMPLATES } from './store-default-data';

@Injectable()
export class InitializeStoreDataUseCase {
  private readonly logger = new Logger(InitializeStoreDataUseCase.name);

  constructor(
    @Inject(HOLIDAY_REPOSITORY)
    private readonly holidayRepository: HolidayRepository,
    @Inject(MAIL_TEMPLATE_REPOSITORY)
    private readonly mailTemplateRepository: MailTemplateRepository,
  ) {}

  async execute(storeId: string, organizationId: string): Promise<void> {
    await Promise.all([
      this.createDefaultHolidays(storeId, organizationId),
      this.createDefaultMailTemplates(storeId, organizationId),
    ]);
  }

  private async createDefaultHolidays(storeId: string, organizationId: string): Promise<void> {
    try {
      const holidays = DEFAULT_JAPANESE_HOLIDAYS.map((data) =>
        Holiday.create({
          name: data.name,
          date: new Date(data.date + 'T00:00:00+09:00'),
          organizationId,
          storeId,
        }),
      );

      await this.holidayRepository.createMany(holidays);
      this.logger.log(`Created ${holidays.length} default holidays for store ${storeId}`);
    } catch (error) {
      this.logger.warn(
        `Failed to create default holidays for store ${storeId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private async createDefaultMailTemplates(storeId: string, organizationId: string): Promise<void> {
    try {
      const mailTemplates = DEFAULT_MAIL_TEMPLATES.map((data) =>
        MailTemplate.create({
          name: data.name,
          titleTemplate: data.titleTemplate,
          bodyTemplate: data.bodyTemplate,
          organizationId,
          storeId,
          isActive: data.isActive,
        }),
      );

      await this.mailTemplateRepository.createMany(mailTemplates);
      this.logger.log(
        `Created ${mailTemplates.length} default mail templates for store ${storeId}`,
      );
    } catch (error) {
      this.logger.warn(
        `Failed to create default mail templates for store ${storeId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
