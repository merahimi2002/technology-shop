ALTER TABLE "Product"
    ADD COLUMN "featuresFa" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "featuresEn" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "ProductVariant"
    ADD COLUMN "colorFa" TEXT,
    ADD COLUMN "colorEn" TEXT,
    ADD COLUMN "colorHex" TEXT,
    ADD COLUMN "coverImagePath" TEXT;
