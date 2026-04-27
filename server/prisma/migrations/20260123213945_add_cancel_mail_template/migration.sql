-- AlterTable
ALTER TABLE "courses" ADD COLUMN     "cancelMailTemplateId" UUID;

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_cancelMailTemplateId_fkey" FOREIGN KEY ("cancelMailTemplateId") REFERENCES "mail_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;
