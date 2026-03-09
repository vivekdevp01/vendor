/*
  Warnings:

  - You are about to drop the column `approved` on the `User` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "User_approved_idx";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "approved",
ADD COLUMN     "approvals" JSONB DEFAULT '{}';

-- DropEnum
DROP TYPE "ApprovalStatus";
