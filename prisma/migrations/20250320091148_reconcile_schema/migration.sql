-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gstNumber" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GST" (
    "gstNumber" TEXT NOT NULL,

    CONSTRAINT "GST_pkey" PRIMARY KEY ("gstNumber")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_gstNumber_key" ON "User"("gstNumber");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_gstNumber_fkey" FOREIGN KEY ("gstNumber") REFERENCES "GST"("gstNumber") ON DELETE SET NULL ON UPDATE CASCADE;
