ALTER TABLE "ProductVariant"
    ADD COLUMN "alternateImagePaths" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

-- Preserve the published MX Master 3S color assignments by saved path.
WITH photo_groups(paths) AS (
    VALUES
        (ARRAY[
            '1542a951-5f60-407f-bd00-256e70c6e2b9.webp',
            '4c661f2d-c48a-47eb-bc7e-c0fff100ff9b.webp',
            '1aab074d-e248-42da-af55-7f2c02cbdff0.webp'
        ]),
        (ARRAY[
            'bf10ebe6-a07d-4a80-8171-b342039c2f03.webp',
            'd491ac55-fe68-42ed-988f-79d69e0e3810.webp',
            'edb19fb7-b742-484b-a943-d0a4c3b75250.webp'
        ])
)
UPDATE "ProductVariant" AS variant
SET "alternateImagePaths" = ARRAY(
    SELECT image.path
    FROM "ProductImage" AS image
    WHERE image."productId" = product.id
        AND image.path = ANY (photo_groups.paths)
        AND image.path <> variant."coverImagePath"
    ORDER BY image.position
)
FROM "Product" AS product, photo_groups
WHERE variant."productId" = product.id
    AND product.slug = 'logitech-mx-master-3s'
    AND variant."coverImagePath" = ANY (photo_groups.paths);
