import Image from 'next/image';
import { Title } from '@/components/title';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { Pagination } from '@/components/pagination';
import {
  CatalogProductCard,
  catalogProductCardSelect,
} from '@/components/store/catalog-product-card';
import { CategoryProductsSkeleton } from '@/components/store/category-page-skeleton';
import { CategoryBanner } from '@/components/store/category-banner';
import { productCardGrid } from '@/components/store/product-card-skeleton';
import { HomeMotion, HomeItem } from '@/components/store/home-motion';
import {
  StorefrontLoading,
  StorefrontReady,
} from '@/components/store/storefront-loading';
import { getDb } from '@/lib/db';
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import catalogBanner from '@/public/products/laptops-desktops-banner.webp';

type Props = PageProps<'/[locale]/products'>;

const brands = ['apple', 'samsung', 'logitech'] as const;
type Brand = (typeof brands)[number];

async function ProductList({
  locale,
  page,
  brand,
}: {
  locale: string;
  brand?: Brand;
  page: string | string[] | undefined;
}) {
  await connection();
  const where = {
    status: 'ACTIVE' as const,
    ...(brand && {
      nameEn: { startsWith: brand + ' ', mode: 'insensitive' as const },
    }),
  };
  const db = getDb();
  const total = await db.product.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE));
  const requested =
    typeof page === 'string' && /^\d+$/.test(page) ? Number(page) : 1;
  const current = Math.max(1, Math.min(pageCount, requested));
  const products = await db.product.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    skip: (current - 1) * DEFAULT_PAGE_SIZE,
    take: DEFAULT_PAGE_SIZE,
    select: {
      ...catalogProductCardSelect,
      category: { select: { slug: true, nameFa: true, nameEn: true } },
    },
  });
  const messages = locale === 'fa' ? fa : en;

  return (
    <StorefrontReady>
      {products.length ? (
        <ul className={productCardGrid}>
          {products.map((product, index) => (
            <HomeItem
              effect="grid"
              key={product.id}
              className="min-w-0"
              delay={Math.min(index, 5) * 55}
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
        </ul>
      ) : (
        <p className="rounded-box border border-base-300 bg-base-100 p-5">
          {messages.latestProducts.empty}
        </p>
      )}
      {pageCount > 1 && (
        <Pagination
          page={current}
          pageCount={pageCount}
          pathname={`/${locale}/products`}
          query={brand ? 'brand=' + brand : undefined}
          total={total}
          scroll
          className="mt-8"
        />
      )}
    </StorefrontReady>
  );
}

async function CatalogList({
  locale,
  page,
  brand,
}: {
  locale: string;
  page: string | string[] | undefined;
  brand?: Brand;
}) {
  return (
    <StorefrontLoading
      key={(brand ?? '') + (typeof page === 'string' ? page : '1')}
      fallback={<CategoryProductsSkeleton />}
    >
      <Suspense fallback={null}>
        <ProductList brand={brand} locale={locale} page={page} />
      </Suspense>
    </StorefrontLoading>
  );
}

async function CatalogContent({ params, searchParams }: Props) {
  const { locale } = await params;
  const messages = locale === 'fa' ? fa : en;
  const query = await searchParams;
  const brand = brands.find((value) => value === query.brand);
  const title = brand
    ? messages.sliderProducts[brand]
    : messages.navigation.allProducts;

  return (
    <>
      <div className="mx-auto w-[calc(100%_-_64px)] [@media(max-width:1023px)]:w-[calc(100%_-_40px)]">
        {brand ? (
          <header className="flex items-center justify-between gap-5 rounded-box bg-base-200 px-5 py-4 sm:px-12">
            <Title as="h1" className="text-start">
              {title}
            </Title>
            <Image
              src={'/slider/' + brand + '.webp'}
              width={360}
              height={240}
              alt=""
              className="w-2/5 max-w-80"
            />
          </header>
        ) : (
          <CategoryBanner
            locale={locale}
            title={title}
            label={messages.brand.name}
            description={messages.latestProducts.catalogBannerDescription}
            image={catalogBanner}
            homeHref={`/${locale}`}
            homeLabel={messages.brand.homeLabel}
            breadcrumbsLabel={messages.categories.breadcrumbs}
            brandLabel={messages.brand.name}
          />
        )}
      </div>
      <section
        aria-label={title}
        className="mx-auto mt-6 max-w-[90rem] px-5 pb-16 text-start [--storefront-entry-duration:280ms] sm:px-8 lg:mt-8 lg:px-16 lg:pb-24"
      >
        <Suspense fallback={<CategoryProductsSkeleton />}>
          <CatalogList locale={locale} page={query.page} brand={brand} />
        </Suspense>
      </section>
    </>
  );
}

export default function CatalogPage(props: Props) {
  return (
    <main
      id="main-content"
      data-product-motion
      tabIndex={-1}
      className="w-full min-w-0 flex-1 py-6 outline-none lg:py-8"
    >
      <HomeMotion>
        <Suspense fallback={<CategoryProductsSkeleton />}>
          <CatalogContent {...props} />
        </Suspense>
      </HomeMotion>
    </main>
  );
}
