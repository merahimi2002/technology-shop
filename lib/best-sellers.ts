import 'server-only';
import { getDb } from '@/lib/db';
import { HOME_SELECTION_LIMIT, orderedItems } from '@/lib/home-products';
import { catalogProductCardSelect } from '@/components/store/catalog-product-card';

const select = {
  ...catalogProductCardSelect,
  category: { select: { slug: true, nameFa: true, nameEn: true } },
} as const;

export async function getBestSellers() {
  const db = getDb();
  const settings = await db.siteSettings.findUnique({
    where: { id: 'site' },
    select: { bestSellerIds: true, homeProductIds: true },
  });
  async function load(ids: string[]) {
    if (!ids.length) return [];
    const items = await db.product.findMany({
      where: { status: 'ACTIVE', id: { in: ids } },
      select,
    });
    return orderedItems(items, ids);
  }
  const manual = await load(settings?.bestSellerIds ?? []);
  if (manual.length) return { products: manual, ranked: true };

  // Aggregate at product level so separate variants contribute to the same rank.
  const sold = await db.$queryRaw<{ id: string }[]>`
 SELECT p.id
 FROM "OrderItem" i
 JOIN "Order" o ON o.id = i."orderId"
 JOIN "ProductVariant" v ON v.id = i."variantId"
 JOIN "Product" p ON p.id = v."productId"
 WHERE o.status IN ('PAID','PROCESSING','SHIPPED','DELIVERED') AND p.status = 'ACTIVE'
 GROUP BY p.id
 ORDER BY SUM(i.quantity) DESC, p.id ASC
 LIMIT ${HOME_SELECTION_LIMIT}
 `;
  const ranked = await load(sold.map((item) => item.id));
  if (ranked.length) return { products: ranked, ranked: true };

  const picks = await load(settings?.homeProductIds ?? []);
  const available = picks.filter((item) =>
    item.variants.some((variant) => variant.stock > 0),
  );
  const products = available.length
    ? available.slice(0, 5)
    : await db.product.findMany({
        where: {
          status: 'ACTIVE',
          variants: { some: { isActive: true, stock: { gt: 0 } } },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        take: 5,
        select,
      });
  return { products, ranked: false };
}
