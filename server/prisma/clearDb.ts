import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearDatabase() {
  console.log('🗑️  全テーブルのデータを削除中...');

  // 外部キー制約を考慮した削除順序（子テーブル → 親テーブル）
  const deleteOperations = [
    { name: 'Review', operation: prisma.review.deleteMany() },
    { name: 'Reservation', operation: prisma.reservation.deleteMany() },
    { name: 'Session', operation: prisma.session.deleteMany() },
    { name: 'Schedule', operation: prisma.schedule.deleteMany() },
    { name: 'Customer', operation: prisma.customer.deleteMany() },
    { name: 'Course', operation: prisma.course.deleteMany() },
    { name: 'MailTemplate', operation: prisma.mailTemplate.deleteMany() },
    { name: 'Category', operation: prisma.category.deleteMany() },
    { name: 'EmployeeStore', operation: prisma.employeeStore.deleteMany() },
    { name: 'Employee', operation: prisma.employee.deleteMany() },
    { name: 'Store', operation: prisma.store.deleteMany() },
    { name: 'Organization', operation: prisma.organization.deleteMany() },
  ];

  for (const { name, operation } of deleteOperations) {
    const result = await operation;
    console.log(`  ✓ ${name}: ${result.count}件削除`);
  }

  console.log('✅ 全テーブルのデータ削除完了');
}

clearDatabase()
  .catch((e) => {
    console.error('❌ エラーが発生しました:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
