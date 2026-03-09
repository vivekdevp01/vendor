-- AlterTable
ALTER TABLE "User" ADD COLUMN     "gstAddress" TEXT,
ALTER COLUMN "approved" DROP NOT NULL,
ALTER COLUMN "approved" SET DEFAULT 'pending',
ALTER COLUMN "approved" SET DATA TYPE TEXT;
