/*
  Warnings:

  - A unique constraint covering the columns `[accountNumber]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[ifscCode]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "accountNumber" TEXT,
ADD COLUMN     "bankAddress" TEXT,
ADD COLUMN     "bankBranch" TEXT,
ADD COLUMN     "bankHolderName" TEXT,
ADD COLUMN     "bankName" TEXT,
ADD COLUMN     "bankState" TEXT,
ADD COLUMN     "ifscCode" TEXT,
ADD COLUMN     "micrCode" TEXT,
ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'user';

-- CreateIndex
CREATE UNIQUE INDEX "User_accountNumber_key" ON "User"("accountNumber");

-- CreateIndex
CREATE UNIQUE INDEX "User_ifscCode_key" ON "User"("ifscCode");
