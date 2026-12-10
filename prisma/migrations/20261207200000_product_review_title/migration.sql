ALTER TABLE "ProductReview"
    ADD COLUMN "title" VARCHAR(120),
    ADD CONSTRAINT "ProductReview_title_check"
        CHECK ("title" IS NULL OR char_length(btrim("title")) BETWEEN 1 AND 120);
