/*
  Warnings:

  - A unique constraint covering the columns `[sessionId]` on the table `scores` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `sessionId` to the `scores` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "scores" ADD COLUMN     "sessionId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "scores_sessionId_key" ON "scores"("sessionId");

-- AddForeignKey
ALTER TABLE "scores" ADD CONSTRAINT "scores_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "game_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
