/*
  Warnings:

  - A unique constraint covering the columns `[mobileNumber]` on the table `Vendor` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Vendor" ADD COLUMN     "blocklisted" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_mobileNumber_key" ON "Vendor"("mobileNumber");
