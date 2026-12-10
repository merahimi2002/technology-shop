BEGIN;

CREATE TABLE "ProductQuestion" (
    "id" TEXT PRIMARY KEY,
    "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "title" VARCHAR(120) NOT NULL CHECK (char_length(btrim("title")) BETWEEN 1 AND 120),
    "body" TEXT NOT NULL CHECK (char_length(btrim("body")) BETWEEN 1 AND 2000),
    "details" TEXT CHECK ("details" IS NULL OR char_length(btrim("details")) BETWEEN 1 AND 2000),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" TIMESTAMPTZ(3)
);

CREATE INDEX "ProductQuestion_productId_approvedAt_createdAt_idx" ON "ProductQuestion"("productId", "approvedAt", "createdAt");
CREATE INDEX "ProductQuestion_userId_idx" ON "ProductQuestion"("userId");

ALTER TABLE "ProductQuestion" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "ProductQuestion" FROM PUBLIC, anon, authenticated;

COMMIT;
