-- AlterTable
ALTER TABLE "Admin" ADD COLUMN     "driveConnectedAt" TIMESTAMP(3),
ADD COLUMN     "driveEmail" TEXT,
ADD COLUMN     "driveRefreshTokenEnc" TEXT;
