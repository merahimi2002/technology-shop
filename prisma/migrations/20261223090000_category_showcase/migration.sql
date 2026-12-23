ALTER TABLE "SiteSettings"
  ADD COLUMN "showcaseCategoryId" TEXT,
  ADD COLUMN "showcaseProductIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
