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
import { ProductCardSkeleton, productCardGrid } from './product-card-skeleton';
import productEntry from './product-entry.module.css';
import { StorefrontLoading, StorefrontReady } from './storefront-loading';
import { StorefrontRetry } from './storefront-retry';

const latestProductCount = 4;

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
      <div className={productCardGrid} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

async function LatestProductList({ locale }: { locale: 'fa' | 'en' }) {
  await connection();
  const products = await Promise.resolve()
    .then(() =>
      getDb().product.findMany({
        where: { status: 'ACTIVE' },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        take: latestProductCount,
        select: {
          ...catalogProductCardSelect,
          category: { select: { slug: true, nameFa: true, nameEn: true } },
        },
      }),
    )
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
        <ul className={productCardGrid}>
          {products.map((product, index) => (
            <li
              key={product.id}
              className={`min-w-0 ${productEntry.enter}`}
              style={{ transitionDelay: `${index * 55}ms` }}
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
            </li>
          ))}
        </ul>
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
}: Pick<PageProps<'/[locale]'>, 'params'>) {
  const { locale: routeLocale } = await params;
  const locale = routeLocale === 'fa' ? 'fa' : 'en';
  const messages = (locale === 'fa' ? fa : en).latestProducts;

  return (
    <section
      id="latest-products"
      aria-labelledby="latest-products-title"
      className="mx-auto max-w-[90rem] scroll-mt-48 px-5 pb-16 text-start [--storefront-entry-duration:280ms] sm:px-8 lg:px-16 lg:pb-24 xl:scroll-mt-32"
    >
      <Title id="latest-products-title" className="mb-6 scroll-mt-32 sm:mb-8">
        {messages.title}
      </Title>
      <StorefrontLoading
        fallback={<LatestProductsSkeleton label={messages.loading} />}
      >
        <Suspense fallback={null}>
          <LatestProductList locale={locale} />
        </Suspense>
      </StorefrontLoading>
    </section>
  );
}
