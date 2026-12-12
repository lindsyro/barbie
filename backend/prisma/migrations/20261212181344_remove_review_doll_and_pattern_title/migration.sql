/*
  Warnings:

  - You are about to drop the column `doll` on the `reviews` table. All the data in the column will be lost.
  - You are about to drop the column `patternTitle` on the `reviews` table. All the data in the column will be lost.
  - Made the column `patternId` on table `reviews` required. This step will fail if there are existing NULL values in that column.
  - Made the column `userId` on table `reviews` required. This step will fail if there are existing NULL values in that column.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_reviews" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "author" TEXT NOT NULL,
    "rating" INTEGER NOT NULL DEFAULT 5,
    "text" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "patternId" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "reviews_patternId_fkey" FOREIGN KEY ("patternId") REFERENCES "patterns" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_reviews" ("author", "createdAt", "id", "isPublished", "patternId", "rating", "text", "userId") SELECT "author", "createdAt", "id", "isPublished", "patternId", "rating", "text", "userId" FROM "reviews";
DROP TABLE "reviews";
ALTER TABLE "new_reviews" RENAME TO "reviews";
CREATE INDEX "reviews_patternId_idx" ON "reviews"("patternId");
CREATE INDEX "reviews_userId_idx" ON "reviews"("userId");
CREATE INDEX "reviews_isPublished_createdAt_idx" ON "reviews"("isPublished", "createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
