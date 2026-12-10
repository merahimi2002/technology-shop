BEGIN;

CREATE TYPE "ProductRatingSource" AS ENUM ('AUTO', 'CUSTOMER', 'MANUAL');
ALTER TABLE "Product"
    ADD COLUMN "ratingSource" "ProductRatingSource" NOT NULL DEFAULT 'AUTO',
    ADD COLUMN "showWhenOutOfStock" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "useManualRecommendations" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "ProductVariant"
    ADD COLUMN "originalPrice" DECIMAL(18,0),
    ADD CONSTRAINT "ProductVariant_originalPrice_check"
        CHECK ("originalPrice" IS NULL OR "originalPrice" > "price");

CREATE TABLE "ProductRecommendation" (
    "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "recommendedProductId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "position" INTEGER NOT NULL CHECK ("position" BETWEEN 0 AND 3),
    PRIMARY KEY ("productId", "recommendedProductId"),
    CHECK ("productId" <> "recommendedProductId")
);
CREATE UNIQUE INDEX "ProductRecommendation_productId_position_key" ON "ProductRecommendation"("productId", "position");
CREATE INDEX "ProductRecommendation_recommendedProductId_idx" ON "ProductRecommendation"("recommendedProductId");
ALTER TABLE "ProductRecommendation" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "ProductRecommendation" FROM PUBLIC, anon, authenticated;

ALTER TABLE "ProductReview"
    ADD COLUMN "rejectedAt" TIMESTAMPTZ(3),
    ADD CONSTRAINT "ProductReview_moderation_check"
        CHECK ("approvedAt" IS NULL OR "rejectedAt" IS NULL);
ALTER TABLE "ProductQuestion"
    ADD COLUMN "rejectedAt" TIMESTAMPTZ(3),
    ADD COLUMN "answer" TEXT,
    ADD CONSTRAINT "ProductQuestion_moderation_check"
        CHECK ("approvedAt" IS NULL OR "rejectedAt" IS NULL),
    ADD CONSTRAINT "ProductQuestion_answer_check"
        CHECK ("answer" IS NULL OR char_length(btrim("answer")) BETWEEN 1 AND 2000);

COMMIT;
