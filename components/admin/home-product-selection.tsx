import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { HomeProductsEditor } from '@/components/admin/home-products-editor';
import { ShowcaseEditor } from './showcase-editor';
import { categoryImageUrl } from '@/lib/store-navigation';
import { productImageUrl } from '@/lib/admin/product-image-config';
import {
  validShowcase,
  showcaseFields,
  showcaseSize,
  showcaseSelect,
  showcaseSlots,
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
        ...showcaseSelect,
        showcaseDraft: showcase,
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
          select: { id: true, nameFa: true, nameEn: true, imagePath: true },
          orderBy: locale === 'fa' ? { nameFa: 'asc' } : { nameEn: 'asc' },
        }),
  ]);
  if (showcase) {
    const draft = validShowcase(settings?.showcaseDraft)
      ? settings.showcaseDraft
      : null;
    const source = draft ? showcaseFields(draft) : settings;
    const slots = showcaseSlots(
      products.map((p) => p.categoryId),
      source,
    ).map((slot) => ({
      ...slot,
      ids: orderedItems(
        products.filter((p) => p.categoryId === slot.category),
        slot.ids,
      )
        .slice(0, slot.limit)
        .map((p) => p.id),
    }));
    return (
      <ShowcaseEditor
        categories={categories.map(({ imagePath, ...c }) => ({
          ...c,
          image: categoryImageUrl(c.id, imagePath),
        }))}
        slots={slots}
        hasDraft={!!draft}
        initialCount={showcaseSize(source?.showcaseLimits.length)}
        products={products.map(({ images, ...p }) => ({
          ...p,
          image: productImageUrl(images[0]?.path),
        }))}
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
