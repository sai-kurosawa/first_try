-- AlterTable
ALTER TABLE "courses" ADD COLUMN     "showAge" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "age" INTEGER;

-- AlterTable
ALTER TABLE "reservations" ADD COLUMN     "age" INTEGER;
