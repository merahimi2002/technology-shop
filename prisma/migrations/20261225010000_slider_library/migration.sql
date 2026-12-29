BEGIN;
CREATE TABLE "Slider" (
  "id" TEXT PRIMARY KEY,
  "nameFa" TEXT NOT NULL,
  "nameEn" TEXT NOT NULL,
  "sliderSelection" JSONB NOT NULL DEFAULT '{}',
  "sliderDraft" JSONB NOT NULL DEFAULT '{}',
  "sliderDirty" BOOLEAN NOT NULL DEFAULT false
);
ALTER TABLE "Slider" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON "Slider" FROM anon, authenticated;
INSERT INTO "Slider" ("id","nameFa","nameEn") VALUES ('home','اسلایدر صفحه اول','Homepage slider');
UPDATE "Slider" SET "sliderSelection"=s."sliderSelection", "sliderDraft"=s."sliderDraft", "sliderDirty"=s."sliderDirty"
FROM "SiteSettings" s WHERE s.id='site' AND "Slider".id='home';
ALTER TABLE "HomeSlide" ADD COLUMN "sliderId" TEXT NOT NULL DEFAULT 'home' REFERENCES "Slider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PublishedSlide" ADD COLUMN "sliderId" TEXT NOT NULL DEFAULT 'home' REFERENCES "Slider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "HomeSlide_sliderId_idx" ON "HomeSlide"("sliderId");
CREATE INDEX "PublishedSlide_sliderId_idx" ON "PublishedSlide"("sliderId");
COMMIT;
