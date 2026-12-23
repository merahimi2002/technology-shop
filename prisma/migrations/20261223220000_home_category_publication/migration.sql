-- Zero keeps all categories visible for existing automatic carousels.
ALTER TABLE "SiteSettings"
  ADD COLUMN "homeCategoryCount" INTEGER NOT NULL DEFAULT 0 CHECK ("homeCategoryCount" IN (0, 3, 6, 9, 12)),
  ADD COLUMN "homeCategoryDraft" JSONB NOT NULL DEFAULT '{}'::jsonb;
