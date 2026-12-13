'use server';

import { z } from 'zod';
import {
  catalogProductCardSelect,
  getCatalogProductCardProps,
} from '@/components/store/catalog-product-card';
import { slugSchema } from '@/lib/admin/product-input';
import { getDb } from '@/lib/db';

const requestSchema = z.object({
  locale: z.enum(['fa', 'en']),
  slugs: z.array(slugSchema).max(50),
});

export async function readWishlistCards(locale: string, slugs: string[]) {
  const parsed = requestSchema.parse({ locale, slugs });
  const products = await getDb().product.findMany({
    where: { status: 'ACTIVE', slug: { in: parsed.slugs } },
    select: {
      ...catalogProductCardSelect,
      category: { select: { slug: true, nameFa: true, nameEn: true } },
    },
  });
  return products.map((product) =>
    getCatalogProductCardProps({
      product,
      locale: parsed.locale,
      category:
        parsed.locale === 'fa'
          ? product.category.nameFa
          : product.category.nameEn,
      categorySlug: product.category.slug,
    }),
  );
}
