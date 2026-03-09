/*
  Warnings:

  - You are about to drop the column `officeAddresss` on the `Admin` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Admin" DROP COLUMN "officeAddresss",
ADD COLUMN     "officeAddress" TEXT;
