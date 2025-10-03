/*
  Warnings:

  - Added the required column `projectLanguage` to the `Project` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Languages" AS ENUM ('JAVASCRIPT', 'PYTHON', 'JAVA', 'C', 'Rust', 'PHP', 'SWIFT', 'TYPESCRIPT');

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "projectLanguage" "Languages" NOT NULL;
