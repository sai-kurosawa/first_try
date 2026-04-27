import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { DEFAULT_MAIL_TEMPLATES } from '../application/store/store-default-data';

interface SeedMailTemplateResult {
  success: boolean;
  totalCreated: number;
  totalSkipped: number;
  duration: number;
}

@Injectable()
export class SeedMailTemplateBatchService {
  private readonly logger = new Logger(SeedMailTemplateBatchService.name);

  constructor(private readonly prisma: PrismaService) {}

  async execute(): Promise<SeedMailTemplateResult> {
    this.logger.log('Starting mail template seeding batch job');
    const startTime = Date.now();

    let totalCreated = 0;
    let totalSkipped = 0;

    try {
      const organizations = await this.prisma.organization.findMany();

      if (organizations.length === 0) {
        this.logger.warn('No organizations found. Please create organizations first.');
        return {
          success: true,
          totalCreated: 0,
          totalSkipped: 0,
          duration: Date.now() - startTime,
        };
      }

      for (const org of organizations) {
        this.logger.log(`Processing mail templates for organization: ${org.name} (${org.code})`);

        const stores = await this.prisma.store.findMany({
          where: { organizationId: org.id },
        });

        if (stores.length === 0) {
          this.logger.warn(`No stores found for ${org.name}. Skipping...`);
          continue;
        }

        let orgCreated = 0;
        let orgSkipped = 0;

        for (const store of stores) {
          for (const templateData of DEFAULT_MAIL_TEMPLATES) {
            const existing = await this.prisma.mailTemplate.findFirst({
              where: {
                name: templateData.name,
                storeId: store.id,
              },
            });

            if (existing) {
              orgSkipped++;
              continue;
            }

            await this.prisma.mailTemplate.create({
              data: {
                name: templateData.name,
                titleTemplate: templateData.titleTemplate,
                bodyTemplate: templateData.bodyTemplate,
                isActive: templateData.isActive,
                organizationId: org.id,
                storeId: store.id,
              },
            });
            orgCreated++;
          }
        }

        totalCreated += orgCreated;
        totalSkipped += orgSkipped;

        this.logger.log(`Organization ${org.code}: created=${orgCreated}, skipped=${orgSkipped}`);
      }

      const duration = Date.now() - startTime;
      this.logger.log(
        `Mail template seeding completed: created=${totalCreated}, skipped=${totalSkipped} (${duration}ms)`,
      );

      return { success: true, totalCreated, totalSkipped, duration };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error('Error in mail template seeding batch job', error);
      return { success: false, totalCreated, totalSkipped, duration };
    }
  }
}
