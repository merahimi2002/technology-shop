ALTER TABLE "SiteSettings"
  ADD COLUMN "showcaseDraft" JSONB NOT NULL DEFAULT '[]'::jsonb;
