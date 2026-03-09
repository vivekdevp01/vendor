/*
  Warnings:

  - You are about to drop the column `accountNumber` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `bankAddress` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `bankBranch` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `bankHolderName` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `bankName` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `bankState` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `canceledChequeFileUrl` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `ifscCode` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `micrCode` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `msmeFileUrl` on the `Vendor` table. All the data in the column will be lost.
  - You are about to drop the column `msmeNumber` on the `Vendor` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[level,email,phoneNumber]` on the table `Approver` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Approver_level_email_key";

-- DropIndex
DROP INDEX "Vendor_accountNumber_key";

-- DropIndex
DROP INDEX "Vendor_msmeNumber_idx";

-- DropIndex
DROP INDEX "Vendor_msmeNumber_key";

-- AlterTable
ALTER TABLE "Vendor" DROP COLUMN "accountNumber",
DROP COLUMN "bankAddress",
DROP COLUMN "bankBranch",
DROP COLUMN "bankHolderName",
DROP COLUMN "bankName",
DROP COLUMN "bankState",
DROP COLUMN "canceledChequeFileUrl",
DROP COLUMN "ifscCode",
DROP COLUMN "micrCode",
DROP COLUMN "msmeFileUrl",
DROP COLUMN "msmeNumber";

-- CreateTable
CREATE TABLE "BankDetails" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "accountNumber" TEXT,
    "ifscCode" TEXT,
    "bankName" TEXT,
    "bankHolderName" TEXT,
    "bankState" TEXT,
    "bankAddress" TEXT,
    "bankBranch" TEXT,
    "micrCode" TEXT,
    "canceledChequeFileUrl" TEXT,
    "msmeNumber" TEXT,
    "msmeFileUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BankDetails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompanyDetails" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "streetAddress" TEXT,
    "address1" TEXT,
    "address2" TEXT,
    "address3" TEXT,
    "country" TEXT,
    "stateAndCity" TEXT,
    "zipCode" TEXT,
    "phoneNumber" TEXT,
    "website" TEXT,
    "paymentMethods" TEXT,
    "cinNumber" TEXT,
    "email" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanyDetails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BusinessDetails" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "companyFoundedYear" TEXT,
    "directorName" TEXT,
    "nameOfBusiness" TEXT,
    "businessType" TEXT,
    "otherGroupCompanies" TEXT,
    "msmeType" TEXT,
    "msmeNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessDetails_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BankDetails_vendorId_key" ON "BankDetails"("vendorId");

-- CreateIndex
CREATE UNIQUE INDEX "BankDetails_accountNumber_key" ON "BankDetails"("accountNumber");

-- CreateIndex
CREATE UNIQUE INDEX "BankDetails_msmeNumber_key" ON "BankDetails"("msmeNumber");

-- CreateIndex
CREATE INDEX "BankDetails_accountNumber_idx" ON "BankDetails"("accountNumber");

-- CreateIndex
CREATE INDEX "BankDetails_msmeNumber_idx" ON "BankDetails"("msmeNumber");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyDetails_vendorId_key" ON "CompanyDetails"("vendorId");

-- CreateIndex
CREATE INDEX "CompanyDetails_email_idx" ON "CompanyDetails"("email");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessDetails_vendorId_key" ON "BusinessDetails"("vendorId");

-- CreateIndex
CREATE INDEX "BusinessDetails_msmeNumber_idx" ON "BusinessDetails"("msmeNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Approver_level_email_phoneNumber_key" ON "Approver"("level", "email", "phoneNumber");

-- CreateIndex
CREATE INDEX "Vendor_mobileNumber_idx" ON "Vendor"("mobileNumber");

-- AddForeignKey
ALTER TABLE "BankDetails" ADD CONSTRAINT "BankDetails_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanyDetails" ADD CONSTRAINT "CompanyDetails_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessDetails" ADD CONSTRAINT "BusinessDetails_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;
