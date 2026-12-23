import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { HomeProductsEditor } from '@/components/admin/home-products-editor';
import {
  SHOWCASE_LIMIT,
  showcaseCategories,
  orderedItems,
} from '@/lib/home-products';

export async function HomeProductSelection({
  locale,
  section,
}: {
  locale: string;
  section: '/category-showcase' | '/best-sellers' | '/home-products';
}) {
  await requireAdminUser(locale, section);
  const showcase = section === '/category-showcase';
  const bestSellers = section === '/best-sellers';
  const db = getDb();
  const [settings, products, categories] = await Promise.all([
    db.siteSettings.findUnique({
      where: { id: 'site' },
      select: {
        secondShowcaseCategoryId: true,
        secondShowcaseProductIds: true,
        showcaseCategoryId: true,
        showcaseProductIds: true,
        homeProductIds: true,
        bestSellerIds: true,
      },
    }),
    db.product.findMany({
      where: { status: 'ACTIVE' },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      select: {
        id: true,
        categoryId: true,
        nameFa: true,
        nameEn: true,
        images: {
          orderBy: { position: 'asc' },
          take: 1,
          select: { path: true },
        },
      },
    }),
    !showcase
      ? []
      : db.category.findMany({
          where: { products: { some: { status: 'ACTIVE' } } },
          select: { id: true, nameFa: true, nameEn: true },
          orderBy: locale === 'fa' ? { nameFa: 'asc' } : { nameEn: 'asc' },
        }),
  ]);
  if (showcase) {
    const slots = showcaseCategories(
      products.map((p) => p.categoryId),
      settings?.showcaseCategoryId,
      settings?.secondShowcaseCategoryId,
    ).map((category, index) => ({
      category,
      ids: orderedItems(
        products.filter((p) => p.categoryId === category),
        (index === 0
          ? settings?.showcaseProductIds
          : settings?.secondShowcaseProductIds) ?? [],
      )
        .slice(0, SHOWCASE_LIMIT)
        .map((p) => p.id),
    }));
    return (
      <HomeProductsEditor
        showcase={categories}
        slots={slots}
        products={products}
        initial={[]}
      />
    );
  }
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
