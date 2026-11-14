-- AlterTable
ALTER TABLE "courses" ADD COLUMN     "authorId" TEXT,
ADD COLUMN     "published" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "sample" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "lessons" ADD COLUMN     "authorId" TEXT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "licenceAgreedAt" TIMESTAMP(3),
ADD COLUMN     "teachNote" TEXT,
ADD COLUMN     "teachTopics" TEXT,
ADD COLUMN     "wantsToTeach" BOOLEAN NOT NULL DEFAULT false;

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

