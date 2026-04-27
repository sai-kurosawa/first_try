/*
  Warnings:

  - You are about to drop the column `daysBefore` on the `course_reminder_mail_templates` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "course_reminder_mail_templates" DROP COLUMN "daysBefore",
ADD COLUMN     "hoursBefore" INTEGER NOT NULL DEFAULT 0;
