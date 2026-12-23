-- An empty object means no draft. An empty array selects the newest products.
ALTER TABLE "SiteSettings" ADD COLUMN IF NOT EXISTS "homeProductDraft" JSONB NOT NULL DEFAULT '{}'::jsonb;
