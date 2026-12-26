CREATE TABLE "HomepageLayout" (
  "id" TEXT PRIMARY KEY DEFAULT 'home',
  "version" INTEGER NOT NULL DEFAULT 0,
  "draft" JSONB NOT NULL,
  "published" JSONB NOT NULL,
  "previous" JSONB
);
ALTER TABLE "HomepageLayout" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON "HomepageLayout" FROM anon, authenticated;
