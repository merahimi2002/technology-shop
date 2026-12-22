import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { HomeProductsEditor } from '@/components/admin/home-products-editor';
import { orderedItems } from '@/lib/home-products';

export async function HomeProductSelection({
  locale,
  bestSellers = false,
}: {
  locale: string;
  bestSellers?: boolean;
}) {
  await requireAdminUser(
    locale,
    bestSellers ? '/best-sellers' : '/home-products',
  );
  const db = getDb();
  const [settings, products] = await Promise.all([
    db.siteSettings.findUnique({
      where: { id: 'site' },
      select: { homeProductIds: true, bestSellerIds: true },
    }),
    db.product.findMany({
      where: { status: 'ACTIVE' },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      select: {
        id: true,
        nameFa: true,
        nameEn: true,
        images: {
          orderBy: { position: 'asc' },
          take: 1,
          select: { path: true },
        },
      },
    }),
  ]);
  const ids = orderedItems(
    products,
    (bestSellers ? settings?.bestSellerIds : settings?.homeProductIds) ?? [],
  ).map((p) => p.id);
  return (
    <HomeProductsEditor
      bestSellers={bestSellers}
      products={products}
      initial={ids}
    />
  );
}
