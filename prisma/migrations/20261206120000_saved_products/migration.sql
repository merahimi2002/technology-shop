CREATE TYPE "SavedProductKind" AS ENUM ('FAVORITE', 'COMPARE');

CREATE TABLE "SavedProduct" (
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "kind" "SavedProductKind" NOT NULL,
  PRIMARY KEY ("userId", "kind", "productId")
);

CREATE INDEX "SavedProduct_productId_idx" ON "SavedProduct"("productId");
ALTER TABLE "SavedProduct" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "SavedProduct" FROM anon, authenticated;
