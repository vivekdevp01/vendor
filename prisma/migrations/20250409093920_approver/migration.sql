/*
  Warnings:

  - The primary key for the `GST` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `role` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `approved` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[gstNumber]` on the table `GST` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId]` on the table `GST` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `userId` to the `GST` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('user', 'admin', 'approver');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('pending', 'approved', 'rejected');

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_gstNumber_fkey";

-- AlterTable
ALTER TABLE "GST" DROP CONSTRAINT "GST_pkey",
ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
DROP COLUMN "role",
ADD COLUMN     "role" "UserRole" NOT NULL DEFAULT 'user',
DROP COLUMN "approved",
ADD COLUMN     "approved" "ApprovalStatus" NOT NULL DEFAULT 'pending';

-- CreateTable
CREATE TABLE "Approver" (
    "userId" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Approver_pkey" PRIMARY KEY ("userId")
);

-- CreateIndex
CREATE UNIQUE INDEX "GST_gstNumber_key" ON "GST"("gstNumber");

-- CreateIndex
CREATE UNIQUE INDEX "GST_userId_key" ON "GST"("userId");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_approved_idx" ON "User"("approved");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_gstNumber_idx" ON "User"("gstNumber");

-- CreateIndex
CREATE INDEX "User_panNumber_idx" ON "User"("panNumber");

-- CreateIndex
CREATE INDEX "User_msmeNumber_idx" ON "User"("msmeNumber");

-- AddForeignKey
ALTER TABLE "GST" ADD CONSTRAINT "GST_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Approver" ADD CONSTRAINT "Approver_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
