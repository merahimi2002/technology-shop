import { requireAdminUser } from '@/lib/auth/admin-session';
import { getBestSellers } from '@/lib/best-sellers';
import { getDb } from '@/lib/db';

import {
  BestSellersEditor,
  ShowcaseEditor,
  LatestProductsEditor,
} from './showcase-editor';
import { categoryImageUrl } from '@/lib/store-navigation';
import { productImageUrl } from '@/lib/admin/product-image-config';
import {
  validShowcase,
  latestSelection,
  bestSellerSelection,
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
  const [automatic, settings, products, categories] = await Promise.all([
    bestSellers
      ? Promise.all(
          ([1, 2] as const).map(async (layout) => {
            const result = await getBestSellers({ layout, ids: [] });
            return result.products.map((product) => product.id);
          }),
        )
      : [],
    db.siteSettings.findUnique({
      where: { id: 'site' },
      select: {
        ...showcaseSelect,
        showcaseDraft: showcase,
        homeProductIds: true,
        homeProductCount: section === '/home-products',
        homeProductDraft: section === '/home-products',
        bestSellerIds: true,
        bestSellerLayout: bestSellers,
        bestSellerDraft: bestSellers,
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
  const draft = bestSellers
    ? bestSellerSelection(settings?.bestSellerDraft)
    : null;
  const latestDraft = bestSellers
    ? null
    : latestSelection(settings?.homeProductDraft);
  const ids = orderedItems(
    products,
    draft?.ids ??
      latestDraft?.ids ??
      (bestSellers ? settings?.bestSellerIds : settings?.homeProductIds) ??
      [],
  ).map((p) => p.id);
  const options = products.map(({ images, ...p }) => ({
    ...p,
    image: productImageUrl(images[0]?.path),
  }));
  if (bestSellers)
    return (
      <BestSellersEditor
        automatic={automatic}
        initial={ids}
        initialLayout={
          draft?.layout ?? (settings?.bestSellerLayout === 2 ? 2 : 1)
        }
        hasDraft={draft !== null}
        products={options}
      />
    );
  return (
    <LatestProductsEditor
      initialCount={latestDraft?.count ?? settings?.homeProductCount}
      products={options}
      initial={ids}
      hasDraft={latestDraft !== null}
    />
  );
}
