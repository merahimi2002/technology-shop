import { connection } from 'next/server';
import { Suspense } from 'react';
import { Title } from '@/components/title';
import { getDb } from '@/lib/db';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import {
  CatalogProductCard,
  catalogProductCardSelect,
} from './catalog-product-card';
import { HomeProductCarousel } from './home-product-carousel';
import {
  HOME_SELECTION_LIMIT,
  orderedItems,
  type LatestSelection,
} from '@/lib/home-products';
import { ProductCardSkeleton } from './product-card-skeleton';
import { HomeItem } from './home-motion';
import { StorefrontLoading, StorefrontReady } from './storefront-loading';
import { StorefrontRetry } from './storefront-retry';

const latestProductCount = HOME_SELECTION_LIMIT;
const trackClass =
  'grid grid-flow-col auto-cols-[88%] gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] pt-2 pb-5 select-none data-[dragging]:snap-none pointer-fine:cursor-grab pointer-fine:data-[dragging]:[&_a]:cursor-grabbing sm:auto-cols-[calc((100%_-_1rem)/2)] md:auto-cols-[calc((100%_-_2rem)/3)] lg:auto-cols-[calc((100%_-_3rem)/4)]';

function LatestProductsSkeleton({
  label,
  count = latestProductCount,
}: {
  label: string;
  count?: number;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="motion-reduce:[&_.skeleton]:animate-none"
    >
      <span className="sr-only">{label}</span>
      <div className={trackClass} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

async function LatestProductList({
  locale,
  suffix = '',
  preview,
}: {
  locale: 'fa' | 'en';
  suffix?: string;
  preview?: LatestSelection;
}) {
  await connection();
  const products = await Promise.resolve()
    .then(async () => {
      const db = getDb();
      const settings =
        preview === undefined
          ? await db.siteSettings.findUnique({
              where: { id: 'site' },
              select: { homeProductIds: true, homeProductCount: true },
            })
          : null;
      const ids = preview?.ids ?? settings?.homeProductIds ?? [];
      const select = {
        ...catalogProductCardSelect,
        category: { select: { slug: true, nameFa: true, nameEn: true } },
      } as const;
      if (ids.length) {
        const chosen = await db.product.findMany({
          where: { status: 'ACTIVE', id: { in: ids } },
          select,
        });
        if (chosen.length)
          return orderedItems(chosen, ids).slice(
            0,
            preview?.count ?? ids.length,
          );
      }
      return db.product.findMany({
        where: { status: 'ACTIVE' },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        take:
          preview?.count ?? settings?.homeProductCount ?? latestProductCount,
        select,
      });
    })
    .catch(() => null);

  const messages = (locale === 'fa' ? fa : en).latestProducts;
  return (
    <StorefrontReady
      preview={
        products?.length ? (
          <LatestProductsSkeleton
            label={messages.loading}
            count={products.length}
          />
        ) : undefined
      }
    >
      {products?.length ? (
        <HomeProductCarousel
          labelledBy={'latest-products-title' + suffix}
          trackClass={trackClass}
          count={products.length}
        >
          {products.map((product, index) => (
            <HomeItem
              effect="product"
              key={product.id}
              className="min-w-0 snap-start"
              delay={Math.min(index, 3) * 55}
            >
              <CatalogProductCard
                product={product}
                category={
                  locale === 'fa'
                    ? product.category.nameFa
                    : product.category.nameEn
                }
                categorySlug={product.category.slug}
                locale={locale}
              />
            </HomeItem>
          ))}
        </HomeProductCarousel>
      ) : (
        <div className="rounded-box border border-base-300 bg-base-100 p-5">
          {products ? (
            <p>{messages.empty}</p>
          ) : (
            <StorefrontRetry message={messages.unavailable} />
          )}
        </div>
      )}
    </StorefrontReady>
  );
}

export async function LatestProducts({
  params,
  title,
  embedded = false,
  suffix = '',
  preview,
}: Pick<PageProps<'/[locale]'>, 'params'> & {
  title?: string;
  embedded?: boolean;
  suffix?: string;
  preview?: LatestSelection;
}) {
  const { locale: routeLocale } = await params;
  const locale = routeLocale === 'fa' ? 'fa' : 'en';
  const messages = (locale === 'fa' ? fa : en).latestProducts;

  return (
    <section
      id={'latest-products' + suffix}
      aria-labelledby={'latest-products-title' + suffix}
      className="mx-auto max-w-[90rem] scroll-mt-48 px-5 pb-16 text-start [--storefront-entry-duration:280ms] sm:px-8 lg:px-16 lg:pb-24 xl:scroll-mt-32"
    >
      <Title
        as={preview && !embedded ? 'h1' : 'h2'}
        id={'latest-products-title' + suffix}
        className="mb-6 scroll-mt-32 sm:mb-8"
      >
        {title || messages.title}
      </Title>
      <StorefrontLoading
        fallback={
          <LatestProductsSkeleton
            count={preview?.ids.length || preview?.count}
            label={messages.loading}
          />
        }
      >
        <Suspense fallback={null}>
          <LatestProductList
            suffix={suffix}
            preview={preview}
            locale={locale}
          />
        </Suspense>
      </StorefrontLoading>
    </section>
  );
}
