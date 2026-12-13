import type { NextRequest } from 'next/server';
import { slugSchema } from '@/lib/admin/product-input';
import { getDb } from '@/lib/db';
import {
  comparisonBatchSize,
  type ComparisonProduct,
} from '@/lib/product-comparison';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const slugs = [...new Set(query.getAll('slug'))];
  if (slugs.length > comparisonBatchSize) {
    return new Response(null, { status: 400 });
  }
  const validSlugs = slugs.filter((slug) => slugSchema.safeParse(slug).success);
  if (!validSlugs.length) return Response.json([]);

  const persian = query.get('locale') === 'fa';
  const products = await getDb().product.findMany({
    where: { status: 'ACTIVE', slug: { in: validSlugs } },
    select: {
      slug: true,
      nameFa: true,
      nameEn: true,
      featuresFa: true,
      featuresEn: true,
      showWhenOutOfStock: true,
      category: { select: { nameFa: true, nameEn: true } },
      images: { orderBy: { position: 'asc' }, take: 1, select: { path: true } },
      variants: {
        where: { isActive: true },
        orderBy: [{ price: 'asc' }, { id: 'asc' }],
        select: { price: true, stock: true },
      },
    },
  });

  const comparison = products.flatMap((product): ComparisonProduct[] => {
    const available = product.variants.find(({ stock }) => stock > 0);
    const variant = available ?? product.variants[0];
    if (!variant || (!available && !product.showWhenOutOfStock)) return [];
    const image = product.images[0]?.path;
    return [
      {
        slug: product.slug,
        name: persian ? product.nameFa : product.nameEn,
        category: persian ? product.category.nameFa : product.category.nameEn,
        image: image
          ? `/api/products/images/${encodeURIComponent(image)}`
          : null,
        price: variant.price.toFixed(0),
        inStock: Boolean(available),
        specifications: persian ? product.featuresFa : product.featuresEn,
      },
    ];
  });
  return Response.json(comparison, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
