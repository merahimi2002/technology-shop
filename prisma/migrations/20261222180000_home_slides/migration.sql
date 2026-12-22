CREATE TABLE "HomeSlide" (
  "id" TEXT PRIMARY KEY,
  "position" INTEGER NOT NULL,
  "imagePath" TEXT NOT NULL,
  "titleFa" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "subtitleFa" TEXT NOT NULL,
  "subtitleEn" TEXT NOT NULL,
  "descriptionFa" TEXT NOT NULL,
  "descriptionEn" TEXT NOT NULL,
  "buttonFa" TEXT NOT NULL,
  "buttonEn" TEXT NOT NULL,
  "href" TEXT NOT NULL,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL
);
