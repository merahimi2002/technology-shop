import 'server-only';
import { cache } from 'react';
import { getDb } from '@/lib/db';
import {
  HOME_SELECTION_LIMIT,
  orderedItems,
  ZIGZAG_COUNT,
  type BestSellerSelection,
} from '@/lib/home-products';
import { catalogProductCardSelect } from '@/components/store/catalog-product-card';

const select = {
  ...catalogProductCardSelect,
  category: { select: { slug: true, nameFa: true, nameEn: true } },
} as const;

// Aggregate at product level so separate variants contribute to the same rank.
const loadSales = cache(async () => {
  const db = getDb();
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
  return sold.map((item) => item.id);
});

export const getBestSellerSettings = cache(async () =>
  getDb().siteSettings.findUnique({
    where: { id: 'site' },
    select: {
      bestSellerIds: true,
      bestSellerLayout: true,
      homeProductIds: true,
    },
  }),
);
export async function getBestSellers(preview?: BestSellerSelection) {
  const db = getDb();
  const settings = await getBestSellerSettings();
  async function load(ids: string[]) {
    if (!ids.length) return [];
    const items = await db.product.findMany({
      where: { status: 'ACTIVE', id: { in: ids } },
      select,
    });
    return orderedItems(items, ids);
  }
  const zigzag = (preview?.layout ?? settings?.bestSellerLayout) === 2;
  const manual = await load(preview?.ids ?? settings?.bestSellerIds ?? []);
  if (zigzag) {
    const products = [...manual];
    const append = (items: typeof products) => {
      for (const item of items) {
        if (products.length === ZIGZAG_COUNT) break;
        if (!products.some((p) => p.id === item.id)) products.push(item);
      }
    };
    if (products.length < ZIGZAG_COUNT) append(await load(await loadSales()));
    const rankedCount = products.length;
    if (products.length < ZIGZAG_COUNT)
      append(
        (await load(settings?.homeProductIds ?? [])).filter((p) =>
          p.variants.some((v) => v.stock > 0),
        ),
      );
    if (products.length < ZIGZAG_COUNT)
      append(
        await db.product.findMany({
          where: { status: 'ACTIVE', id: { notIn: products.map((p) => p.id) } },
          orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
          take: ZIGZAG_COUNT - products.length,
          select,
        }),
      );
    return { products, ranked: rankedCount > 0, rankedCount, zigzag: true };
  }
  if (manual.length) return { products: manual, ranked: true };

  const ranked = await load(await loadSales());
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
