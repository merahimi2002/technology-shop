BEGIN;

ALTER TABLE "Product"
    ADD COLUMN "rating" DECIMAL(3,2),
    ADD COLUMN "ratingIsSample" BOOLEAN NOT NULL DEFAULT false,
    ADD CONSTRAINT "Product_rating_check"
        CHECK (("rating" BETWEEN 1 AND 5 OR "rating" IS NULL)
            AND ("rating" IS NOT NULL OR NOT "ratingIsSample"));

UPDATE "Product"
SET "rating" = 3.70, "ratingIsSample" = true
WHERE "slug" = 'logitech-mx-master-3s';

COMMIT;
