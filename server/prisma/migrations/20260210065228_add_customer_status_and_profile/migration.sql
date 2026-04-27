-- CreateEnum
CREATE TYPE "CustomerStatus" AS ENUM ('NEW', 'ENROLLED', 'WITHDRAWN');

-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "birthDate" TIMESTAMP(3),
ADD COLUMN     "gender" VARCHAR(20),
ADD COLUMN     "nameKana" VARCHAR(100),
ADD COLUMN     "status" "CustomerStatus" NOT NULL DEFAULT 'NEW';
