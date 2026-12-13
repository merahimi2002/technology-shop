import { connection } from 'next/server';
import { Suspense } from 'react';
import { Pagination } from '@/components/pagination';
import { Title } from '@/components/title';
import {
  CatalogProductCard,
  catalogProductCardSelect,
} from '@/components/store/catalog-product-card';
import { CategoryProductsSkeleton } from '@/components/store/category-page-skeleton';
import { productCardGrid } from '@/components/store/product-card-skeleton';
import productEntry from '@/components/store/product-entry.module.css';
import {
  StorefrontLoading,
  StorefrontReady,
} from '@/components/store/storefront-loading';
import { getDb } from '@/lib/db';
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';

type Props = PageProps<'/[locale]/products'>;

async function ProductList({
  locale,
  page,
}: {
  locale: string;
  page: string | string[] | undefined;
}) {
  await connection();
  const where = { status: 'ACTIVE' as const };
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
            <li
              key={product.id}
              className={`min-w-0 ${productEntry.enter}`}
              style={{ transitionDelay: `${Math.min(index, 5) * 55}ms` }}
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
        <p className="rounded-box border border-base-300 bg-base-100 p-5">
          {messages.latestProducts.empty}
        </p>
      )}
      {pageCount > 1 && (
        <Pagination
          page={current}
          pageCount={pageCount}
          pathname={`/${locale}/products`}
          total={total}
          scroll
          className="mt-8"
        />
      )}
    </StorefrontReady>
  );
}

async function CatalogContent({ params, searchParams }: Props) {
  const { locale } = await params;
  const { page } = await searchParams;
  const messages = locale === 'fa' ? fa : en;

  return (
    <>
      <Title as="h1" className="mb-6">
        {messages.navigation.allProducts}
      </Title>
      <StorefrontLoading
        key={typeof page === 'string' ? page : '1'}
        fallback={<CategoryProductsSkeleton />}
      >
        <Suspense fallback={null}>
          <ProductList locale={locale} page={page} />
        </Suspense>
      </StorefrontLoading>
    </>
  );
}

export default function CatalogPage(props: Props) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-[calc(100%_-_40px)] flex-1 py-6 outline-none [--storefront-entry-duration:280ms] lg:w-[calc(100%_-_64px)] lg:py-8"
    >
      <Suspense fallback={<CategoryProductsSkeleton />}>
        <CatalogContent {...props} />
      </Suspense>
    </main>
  );
}
