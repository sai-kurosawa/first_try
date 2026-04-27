-- AlterEnum: Add ON_LEAVE and BANNED to CustomerStatus
ALTER TYPE "CustomerStatus" ADD VALUE 'ON_LEAVE';
ALTER TYPE "CustomerStatus" ADD VALUE 'BANNED';
