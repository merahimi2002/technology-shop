import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { HomeProductsEditor } from '@/components/admin/home-products-editor';
import { orderedProducts } from '@/lib/home-products';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/home-products'>) {
  const { locale } = await params;
  await requireAdminUser(locale, '/home-products');
  const db = getDb();
  const [settings, products] = await Promise.all([
    db.siteSettings.findUnique({
      where: { id: 'site' },
      select: { homeProductIds: true },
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
  const ids = orderedProducts(products, settings?.homeProductIds ?? []).map(
    (p) => p.id,
  );
  return <HomeProductsEditor products={products} initial={ids} />;
}
