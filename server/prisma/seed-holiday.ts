import { PrismaClient } from '@prisma/client';
import { DEFAULT_JAPANESE_HOLIDAYS } from '../src/application/store/store-default-data';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting holiday seeding...');

  const organizations = await prisma.organization.findMany();

  if (organizations.length === 0) {
    console.log('⚠️  No active organizations found. Please create organizations first.');
    return;
  }

  let totalCreated = 0;
  let totalSkipped = 0;

  for (const org of organizations) {
    console.log(`\n📅 Processing holidays for organization: ${org.name} (${org.code})`);

    const stores = await prisma.store.findMany({
      where: {
        organizationId: org.id,
      },
    });

    if (stores.length === 0) {
      console.log(`   ⚠️  No active stores found for ${org.name}. Skipping...`);
      continue;
    }

    let orgCreated = 0;
    let orgSkipped = 0;

    for (const store of stores) {
      console.log(`   🏪 Processing store: ${store.name} (${store.code})`);

      for (const holidayData of DEFAULT_JAPANESE_HOLIDAYS) {
        const holidayDate = new Date(holidayData.date + 'T00:00:00+09:00');

        const existingHoliday = await prisma.holiday.findFirst({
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
        const oldHoliday = await prisma.holiday.findFirst({
          where: {
            date: oldUtcDate,
            organizationId: org.id,
            storeId: store.id,
          },
        });

        if (oldHoliday) {
          await prisma.holiday.update({
            where: { id: oldHoliday.id },
            data: { date: holidayDate },
          });
          orgCreated++;
          continue;
        }

        await prisma.holiday.create({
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

    if (orgCreated > 0) {
      console.log(`   ✅ Created ${orgCreated} holidays for ${org.name}`);
    }
    if (orgSkipped > 0) {
      console.log(`   ℹ️  Skipped ${orgSkipped} holidays (already exist) for ${org.name}`);
    }
  }

  console.log(`\n🌱 Holiday seeding completed!`);
  console.log(`   ✅ Total created: ${totalCreated}`);
  console.log(`   ℹ️  Total skipped: ${totalSkipped}`);
}

main()
  .catch((e) => {
    console.error('❌ Holiday seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
