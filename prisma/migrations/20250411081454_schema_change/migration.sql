/*
  Warnings:

  - You are about to drop the column `userId` on the `Approval` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `GST` table. All the data in the column will be lost.
  - You are about to drop the `ApprovalFlow` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Level` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_LevelApprovers` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[vendorId,level]` on the table `Approval` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[vendorId]` on the table `GST` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `vendorId` to the `Approval` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vendorId` to the `GST` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Approval" DROP CONSTRAINT "Approval_approverId_fkey";

-- DropForeignKey
ALTER TABLE "Approval" DROP CONSTRAINT "Approval_userId_fkey";

-- DropForeignKey
ALTER TABLE "GST" DROP CONSTRAINT "GST_userId_fkey";

-- DropForeignKey
ALTER TABLE "Level" DROP CONSTRAINT "Level_approvalFlowId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_approvalFlowId_fkey";

-- DropForeignKey
ALTER TABLE "_LevelApprovers" DROP CONSTRAINT "_LevelApprovers_A_fkey";

-- DropForeignKey
ALTER TABLE "_LevelApprovers" DROP CONSTRAINT "_LevelApprovers_B_fkey";

-- DropIndex
DROP INDEX "Approval_userId_approverId_level_key";

-- DropIndex
DROP INDEX "GST_userId_key";

-- AlterTable
ALTER TABLE "Approval" DROP COLUMN "userId",
ADD COLUMN     "vendorId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "GST" DROP COLUMN "userId",
ADD COLUMN     "vendorId" TEXT NOT NULL;

-- DropTable
DROP TABLE "ApprovalFlow";

-- DropTable
DROP TABLE "Level";

-- DropTable
DROP TABLE "User";

-- DropTable
DROP TABLE "_LevelApprovers";

-- DropEnum
DROP TYPE "UserRole";

-- CreateTable
CREATE TABLE "Vendor" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "gstNumber" TEXT,
    "gstAddress" TEXT,
    "gstFileUrl" TEXT,
    "name" TEXT,
    "orgName" TEXT,
    "mobileNumber" TEXT,
    "panNumber" TEXT,
    "panFileUrl" TEXT,
    "msmeNumber" TEXT,
    "msmeFileUrl" TEXT,
    "currentLevel" INTEGER NOT NULL DEFAULT 1,
    "status" "ApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "forcePasswordChange" BOOLEAN NOT NULL DEFAULT true,
    "accountNumber" TEXT,
    "ifscCode" TEXT,
    "bankName" TEXT,
    "bankHolderName" TEXT,
    "bankState" TEXT,
    "bankAddress" TEXT,
    "bankBranch" TEXT,
    "micrCode" TEXT,
    "canceledChequeFileUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Admin" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "forcePasswordChange" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Approver" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Approver_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_email_key" ON "Vendor"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_gstNumber_key" ON "Vendor"("gstNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_panNumber_key" ON "Vendor"("panNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_msmeNumber_key" ON "Vendor"("msmeNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_accountNumber_key" ON "Vendor"("accountNumber");

-- CreateIndex
CREATE INDEX "Vendor_email_idx" ON "Vendor"("email");

-- CreateIndex
CREATE INDEX "Vendor_gstNumber_idx" ON "Vendor"("gstNumber");

-- CreateIndex
CREATE INDEX "Vendor_panNumber_idx" ON "Vendor"("panNumber");

-- CreateIndex
CREATE INDEX "Vendor_msmeNumber_idx" ON "Vendor"("msmeNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Approver_level_email_key" ON "Approver"("level", "email");

-- CreateIndex
CREATE UNIQUE INDEX "Approval_vendorId_level_key" ON "Approval"("vendorId", "level");

-- CreateIndex
CREATE UNIQUE INDEX "GST_vendorId_key" ON "GST"("vendorId");

-- AddForeignKey
ALTER TABLE "GST" ADD CONSTRAINT "GST_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Approval" ADD CONSTRAINT "Approval_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Approval" ADD CONSTRAINT "Approval_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "Approver"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
