/*
  Warnings:

  - A unique constraint covering the columns `[chatRoomId]` on the table `Project` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "chatRoomId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Project_chatRoomId_key" ON "Project"("chatRoomId");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_chatRoomId_fkey" FOREIGN KEY ("chatRoomId") REFERENCES "Room"("id") ON DELETE SET NULL ON UPDATE CASCADE;
