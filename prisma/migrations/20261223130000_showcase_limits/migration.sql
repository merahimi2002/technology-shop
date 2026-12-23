ALTER TABLE "SiteSettings"
  ADD COLUMN "showcaseLimits" INTEGER[] NOT NULL DEFAULT ARRAY[2,2],
  ADD COLUMN "thirdShowcaseCategoryId" TEXT,
  ADD COLUMN "thirdShowcaseProductIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD CONSTRAINT "showcase_limits_range" CHECK (
    cardinality("showcaseLimits") IN (2,3) AND "showcaseLimits" <@ ARRAY[2,3]
  );
