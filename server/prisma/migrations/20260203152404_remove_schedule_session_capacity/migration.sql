/*
  Warnings:

  - You are about to drop the column `capacity` on the `schedules` table. All the data in the column will be lost.
  - You are about to drop the column `capacity` on the `sessions` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "schedules" DROP COLUMN "capacity";

-- AlterTable
ALTER TABLE "sessions" DROP COLUMN "capacity";
