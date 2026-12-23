ALTER TABLE "SiteSettings"
  ADD COLUMN "secondShowcaseCategoryId" TEXT,
  ADD COLUMN "secondShowcaseProductIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD CONSTRAINT "distinct_showcase_categories" CHECK ("showcaseCategoryId" <> "secondShowcaseCategoryId");
