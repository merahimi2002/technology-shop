-- An empty object means no draft. An empty array selects automatic ranking.
ALTER TABLE "SiteSettings" ADD COLUMN "bestSellerDraft" JSONB NOT NULL DEFAULT '{}'::jsonb;
