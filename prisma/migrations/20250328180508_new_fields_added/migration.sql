/*
  Warnings:

  - A unique constraint covering the columns `[msmeNumber]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "approved" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "msmeNumber" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_msmeNumber_key" ON "User"("msmeNumber");
