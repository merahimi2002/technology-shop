import { cache, Suspense } from 'react';
import { connection } from 'next/server';
import { GradientButton } from '@/components/gradient-button';
import Image from 'next/image';
import { ArrowLeft, Layers } from 'lucide-react';
import { Title } from '@/components/title';
import { getDb } from '@/lib/db';
import {
  SHOWCASE_LIMIT,
  showcaseCategories,
  orderedItems,
} from '@/lib/home-products';
import { categoryImageUrl } from '@/lib/store-navigation';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import {
  CatalogProductCard,
  catalogProductCardSelect,
} from './catalog-product-card';
import { HomeProductCarousel } from './home-product-carousel';
import { ProductCardSkeleton } from './product-card-skeleton';
import productEntry from './product-entry.module.css';
import { StorefrontLoading, StorefrontReady } from './storefront-loading';
import { StorefrontRetry } from './storefront-retry';

const track =
  'grid grid-flow-col auto-cols-[90%] snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain [scrollbar-width:none] pt-2 pb-5 select-none data-[dragging]:snap-none pointer-fine:cursor-grab sm:auto-cols-[calc((100%_-_1rem)/2)]';
function trackFor(count: number) {
  if (count === 1) return track + ' auto-cols-[100%]! w-full max-w-sm mx-auto';
  return track;
}
function layout(first: boolean, count: number) {
  const base = 'grid items-stretch gap-3 lg:gap-7 ';
  const position = first ? '' : 'lg:[&>div:first-of-type]:order-last ';
  if (count === 1)
    return (
      base +
      position +
      (first
        ? 'lg:justify-start lg:grid-cols-[minmax(17rem,30%)_minmax(0,24rem)]'
        : 'lg:justify-end lg:grid-cols-[minmax(0,24rem)_minmax(17rem,30%)]')
    );
  return (
    base +
    position +
    (first
      ? 'lg:grid-cols-[minmax(17rem,30%)_minmax(0,1fr)]'
      : 'lg:grid-cols-[minmax(0,1fr)_minmax(17rem,30%)]')
  );
}

const orderBy = [{ createdAt: 'desc' as const }, { id: 'asc' as const }];
const getSlots = cache(async () => {
  const db = getDb();
  const settings = await db.siteSettings.findUnique({
    where: { id: 'site' },
    select: {
      showcaseCategoryId: true,
      showcaseProductIds: true,
      secondShowcaseCategoryId: true,
      secondShowcaseProductIds: true,
    },
  });
  const active = await db.product.findMany({
    where: { status: 'ACTIVE' },
    orderBy,
    distinct: ['categoryId'],
    select: { categoryId: true },
  });
  return showcaseCategories(
    active.map((p) => p.categoryId),
    settings?.showcaseCategoryId,
    settings?.secondShowcaseCategoryId,
  ).map((categoryId, index) => ({
    categoryId,
    ids:
      (index === 0
        ? settings?.showcaseProductIds
        : settings?.secondShowcaseProductIds) ?? [],
  }));
});
async function loadShowcase(index: number) {
  const slot = (await getSlots())[index];
  if (!slot) return [];
  const { categoryId, ids } = slot;
  const db = getDb();
  const select = {
    ...catalogProductCardSelect,
    category: {
      select: {
        id: true,
        slug: true,
        nameFa: true,
        nameEn: true,
        imagePath: true,
      },
    },
  } as const;
  if (ids.length) {
    const selected = await db.product.findMany({
      where: { categoryId, status: 'ACTIVE', id: { in: ids } },
      select,
    });
    if (selected.length)
      return orderedItems(selected, ids).slice(0, SHOWCASE_LIMIT);
  }
  return db.product.findMany({
    where: { categoryId, status: 'ACTIVE' },
    orderBy,
    take: SHOWCASE_LIMIT,
    select,
  });
}

function Placeholder({
  first,
  label,
  count = SHOWCASE_LIMIT,
}: {
  first: boolean;
  label: string;
  count?: number;
}) {
  return (
    <div
      role="status"
      className={
        layout(first, count) + ' motion-reduce:[&_.skeleton]:animate-none'
      }
    >
      <span className="sr-only">{label}</span>
      <div className="skeleton min-h-52 rounded-[2rem] lg:my-2" />
      <div className={trackFor(count)} aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

async function Content({
  first,
  locale,
}: {
  first: boolean;
  locale: 'fa' | 'en';
}) {
  await connection();
  const products = await loadShowcase(first ? 0 : 1).catch(() => null);
  const m = locale === 'fa' ? fa : en;
  if (!products)
    return (
      <StorefrontReady>
        <StorefrontRetry message={m.latestProducts.unavailable} />
      </StorefrontReady>
    );
  if (!products.length)
    return (
      <StorefrontReady>
        <div />
      </StorefrontReady>
    );
  const titleId = first ? 'showcase-title' : 'second-showcase-title';
  const category = products[0].category;
  const name = locale === 'fa' ? category.nameFa : category.nameEn;
  const image = categoryImageUrl(category.id, category.imagePath);
  return (
    <StorefrontReady
      preview={
        <Placeholder
          first={first}
          label={m.showcase.loading}
          count={products.length}
        />
      }
    >
      <section
        aria-labelledby={titleId}
        className={layout(first, products.length)}
      >
        <div className="relative isolate flex min-h-52 flex-col items-start justify-center gap-4 overflow-hidden rounded-[2rem] bg-linear-to-br from-secondary/15 via-base-200 to-primary/25 p-5 pe-[38%] sm:p-8 sm:pe-[40%] lg:mt-2 lg:mb-5 lg:items-center lg:p-7 lg:text-center">
          <div
            aria-hidden
            className="absolute -end-8 top-1/2 -z-10 aspect-square w-[46%] -translate-y-1/2 rounded-full border border-primary/30 bg-radial from-base-100 via-base-100/60 to-primary/10 ring-[1.4rem] ring-base-100/30 outline outline-offset-[2.8rem] outline-primary/20 lg:end-auto lg:top-[53%] lg:w-[70%]"
          />
          <span className="badge badge-soft badge-accent badge-lg h-auto gap-2 rounded-full px-3 py-1.5 text-xs font-semibold">
            <Layers size={17} aria-hidden />
            {m.showcase.title}
          </span>
          <Title id={titleId} className="wrap-anywhere">
            {name}
          </Title>
          {image && (
            <Image
              src={image}
              alt=""
              width={400}
              height={400}
              unoptimized
              className="absolute end-2 aspect-square w-[36%] max-h-[90%] rounded-full object-cover ring-4 ring-base-100/50 shadow-xl sm:end-6 lg:static lg:my-auto lg:size-[min(19vw,17rem)]"
            />
          )}
          <GradientButton
            icon={<ArrowLeft />}
            href={`/${locale}/categories/${encodeURIComponent(category.slug)}`}
          >
            {m.showcase.all}
          </GradientButton>
        </div>
        <div className="min-w-0">
          <HomeProductCarousel
            labelledBy={titleId}
            trackClass={trackFor(products.length)}
            count={products.length}
          >
            {products.map((product, index) => (
              <li
                key={product.id}
                className={`min-w-0 snap-start ${productEntry.enter}`}
                style={{ transitionDelay: `${Math.min(index, 3) * 55}ms` }}
              >
                <CatalogProductCard
                  product={product}
                  locale={locale}
                  category={name}
                  categorySlug={category.slug}
                />
              </li>
            ))}
          </HomeProductCarousel>
        </div>
      </section>
    </StorefrontReady>
  );
}

export async function CategoryShowcase({
  params,
}: Pick<PageProps<'/[locale]'>, 'params'>) {
  const locale = (await params).locale === 'fa' ? 'fa' : 'en';
  return (
    <>
      {' '}
      {[true, false].map((first) => (
        <div
          key={String(first)}
          id={first ? 'category-showcase' : 'second-category-showcase'}
          className={`mx-auto max-w-[90rem] scroll-mt-48 px-5 text-start [--storefront-entry-duration:280ms] sm:px-8 lg:px-16 ${first ? 'pb-4 lg:pb-6' : 'pb-16 lg:pb-24'}`}
        >
          <StorefrontLoading
            fallback={
              <Placeholder
                first={first}
                label={(locale === 'fa' ? fa : en).showcase.loading}
              />
            }
          >
            <Suspense fallback={null}>
              <Content first={first} locale={locale} />
            </Suspense>
          </StorefrontLoading>
        </div>
      ))}
    </>
  );
}
