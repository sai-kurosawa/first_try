import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { DEFAULT_JAPANESE_HOLIDAYS } from '../application/store/store-default-data';

interface SeedHolidayResult {
  success: boolean;
  totalCreated: number;
  totalSkipped: number;
  duration: number;
}

@Injectable()
export class SeedHolidayBatchService {
  private readonly logger = new Logger(SeedHolidayBatchService.name);

  constructor(private readonly prisma: PrismaService) {}

  async execute(): Promise<SeedHolidayResult> {
    this.logger.log('Starting holiday seeding batch job');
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
        this.logger.log(`Processing holidays for organization: ${org.name} (${org.code})`);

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
          for (const holidayData of DEFAULT_JAPANESE_HOLIDAYS) {
            const holidayDate = new Date(holidayData.date + 'T00:00:00+09:00');

            const existingHoliday = await this.prisma.holiday.findFirst({
              where: {
                date: holidayDate,
                organizationId: org.id,
                storeId: store.id,
              },
            });

            if (existingHoliday) {
              orgSkipped++;
              continue;
            }

            const oldUtcDate = new Date(holidayData.date + 'T00:00:00.000Z');
            const oldHoliday = await this.prisma.holiday.findFirst({
              where: {
                date: oldUtcDate,
                organizationId: org.id,
                storeId: store.id,
              },
            });

            if (oldHoliday) {
              await this.prisma.holiday.update({
                where: { id: oldHoliday.id },
                data: { date: holidayDate },
              });
              orgCreated++;
              continue;
            }

            await this.prisma.holiday.create({
              data: {
                name: holidayData.name,
                date: holidayDate,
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
        `Holiday seeding completed: created=${totalCreated}, skipped=${totalSkipped} (${duration}ms)`,
      );

      return { success: true, totalCreated, totalSkipped, duration };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error('Error in holiday seeding batch job', error);
      return { success: false, totalCreated, totalSkipped, duration };
    }
  }
}
