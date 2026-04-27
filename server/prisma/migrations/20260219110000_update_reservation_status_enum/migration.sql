-- Add NO_SHOW value to ReservationStatus enum
ALTER TYPE "ReservationStatus" ADD VALUE IF NOT EXISTS 'NO_SHOW';

-- Migrate existing ENROLLED records to COMPLETED
UPDATE "reservations" SET "status" = 'COMPLETED' WHERE "status" = 'ENROLLED';

-- Remove ENROLLED from ReservationStatus enum by recreating the type
-- Step 1: Create new enum type without ENROLLED
CREATE TYPE "ReservationStatus_new" AS ENUM ('NEW', 'COMPLETED', 'CANCELLED', 'NO_SHOW');

-- Step 2: Alter the column to use text temporarily
ALTER TABLE "reservations" ALTER COLUMN "status" TYPE TEXT;

-- Step 3: Drop old enum and rename new one
DROP TYPE "ReservationStatus";
ALTER TYPE "ReservationStatus_new" RENAME TO "ReservationStatus";

-- Step 4: Convert column back to enum
ALTER TABLE "reservations" ALTER COLUMN "status" TYPE "ReservationStatus" USING "status"::"ReservationStatus";
