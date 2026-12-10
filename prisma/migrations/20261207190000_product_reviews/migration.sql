BEGIN;

CREATE TABLE "ProductReview" (
    "id" TEXT PRIMARY KEY,
    "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "rating" INTEGER NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
    "body" TEXT NOT NULL CHECK (char_length(btrim("body")) BETWEEN 1 AND 2000),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" TIMESTAMPTZ(3)
);

CREATE UNIQUE INDEX "ProductReview_productId_userId_key" ON "ProductReview"("productId", "userId");
CREATE INDEX "ProductReview_productId_approvedAt_createdAt_idx" ON "ProductReview"("productId", "approvedAt", "createdAt");
CREATE INDEX "ProductReview_userId_idx" ON "ProductReview"("userId");

ALTER TABLE "ProductReview" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "ProductReview" FROM PUBLIC, anon, authenticated;

COMMIT;
