DO $migration$
BEGIN
  IF to_regclass('"PublishedSlide"') IS NULL THEN
    CREATE TABLE "PublishedSlide" (LIKE "HomeSlide" INCLUDING DEFAULTS);
    ALTER TABLE "PublishedSlide" ADD PRIMARY KEY ("id");
    INSERT INTO "PublishedSlide" SELECT * FROM "HomeSlide";
  END IF;
  ALTER TABLE "SiteSettings"
    ADD COLUMN IF NOT EXISTS "sliderSelection" JSONB NOT NULL DEFAULT '{"ids":[],"count":0}'::jsonb,
    ADD COLUMN IF NOT EXISTS "sliderDraft" JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS "sliderDirty" BOOLEAN NOT NULL DEFAULT false;
END
$migration$;
