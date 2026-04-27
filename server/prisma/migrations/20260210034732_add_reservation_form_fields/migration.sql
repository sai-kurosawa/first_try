-- AlterTable
ALTER TABLE "courses" ADD COLUMN     "showBirthDate" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "showGender" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "showName" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "showNameKana" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "showNotes" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "showPhone" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "showPurpose" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "showReferralSource" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "reservations" ADD COLUMN     "birthDate" DATE,
ADD COLUMN     "gender" VARCHAR(20),
ADD COLUMN     "nameKana" VARCHAR(100),
ADD COLUMN     "purpose" VARCHAR(100),
ADD COLUMN     "purposeOther" TEXT,
ADD COLUMN     "referralSource" VARCHAR(100),
ADD COLUMN     "referralSourceOther" TEXT,
ALTER COLUMN "name" DROP NOT NULL;
