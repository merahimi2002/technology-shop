DO $migration$
BEGIN
  IF to_regclass('"PublishedArticle"') IS NULL THEN
    CREATE TABLE "PublishedArticle" (LIKE "HomeArticle" INCLUDING DEFAULTS);
    ALTER TABLE "PublishedArticle" ADD PRIMARY KEY ("slot");
    ALTER TABLE "PublishedArticle" ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON "PublishedArticle" FROM anon, authenticated;
    INSERT INTO "PublishedArticle" SELECT * FROM "HomeArticle";
  END IF;
  ALTER TABLE "SiteSettings"
    ADD COLUMN IF NOT EXISTS "readingIds" INTEGER[] NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS "readingsDraft" JSONB NOT NULL DEFAULT '{}'::jsonb;
END
$migration$;
