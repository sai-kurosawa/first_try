import { PrismaClient } from '@prisma/client';
import { DEFAULT_MAIL_TEMPLATES } from '../src/application/store/store-default-data';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting mail template seeding...');

  const organizations = await prisma.organization.findMany();

  if (organizations.length === 0) {
    console.log('⚠️  No organizations found. Please create organizations first.');
    return;
  }

  let totalCreated = 0;
  let totalSkipped = 0;

  for (const org of organizations) {
    console.log(`\n📧 Processing mail templates for organization: ${org.name} (${org.code})`);

    const stores = await prisma.store.findMany({
      where: { organizationId: org.id },
    });

    if (stores.length === 0) {
      console.log(`   ⚠️  No stores found for ${org.name}. Skipping...`);
      continue;
    }

    let orgCreated = 0;
    let orgSkipped = 0;

    for (const store of stores) {
      console.log(`   🏪 Processing store: ${store.name} (${store.code})`);

      for (const templateData of DEFAULT_MAIL_TEMPLATES) {
        const existing = await prisma.mailTemplate.findFirst({
          where: {
            name: templateData.name,
            storeId: store.id,
          },
        });

        if (existing) {
          orgSkipped++;
          continue;
        }

        await prisma.mailTemplate.create({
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
        console.log(`      ✅ Created: ${templateData.name}`);
      }
    }

    totalCreated += orgCreated;
    totalSkipped += orgSkipped;

    if (orgCreated > 0) {
      console.log(`   ✅ Created ${orgCreated} mail templates for ${org.name}`);
    }
    if (orgSkipped > 0) {
      console.log(`   ℹ️  Skipped ${orgSkipped} mail templates (already exist) for ${org.name}`);
    }
  }

  console.log(`\n🌱 Mail template seeding completed!`);
  console.log(`   ✅ Total created: ${totalCreated}`);
  console.log(`   ℹ️  Total skipped: ${totalSkipped}`);
}

main()
  .catch((e) => {
    console.error('❌ Mail template seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
