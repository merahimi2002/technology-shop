import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { Pagination } from '@/components/pagination';
import { CategoryBanner } from '@/components/store/category-banner';
import {
  CategoryPageSkeleton,
  CategoryProductsSkeleton,
} from '@/components/store/category-page-skeleton';
import { productCardGrid } from '@/components/store/product-card-skeleton';
import {
  StorefrontLoading,
  StorefrontReady,
} from '@/components/store/storefront-loading';
import productEntry from '@/components/store/product-entry.module.css';
import {
  formatProductPrice,
  ProductCard,
} from '@/components/store/product-card';
import { Title } from '@/components/title';
import { getDb } from '@/lib/db';
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import gamingBanner from '@/public/products/gaming-banner.webp';
import audioBanner from '@/public/products/headphones-speakers-banner.webp';
import laptopsBanner from '@/public/products/laptops-desktops-banner.webp';
import monitorsBanner from '@/public/products/monitors-displays-banner.webp';
import networkingBanner from '@/public/products/networking-banner.webp';
import componentsBanner from '@/public/products/pc-components-banner.webp';
import phonesBanner from '@/public/products/phones-tablets-banner.webp';
import homeBanner from '@/public/products/smart-home-banner.webp';
import accessoriesBanner from '@/public/products/tech-accessories-banner.webp';
import wearablesBanner from '@/public/products/wearables-banner.webp';

type CategoryPageProps = PageProps<'/[locale]/categories/[slug]'>;

const categoryBanners = {
  gaming: gamingBanner,
  'headphones-speakers': audioBanner,
  'laptops-desktops': laptopsBanner,
  'monitors-displays': monitorsBanner,
  networking: networkingBanner,
  'pc-components': componentsBanner,
  'phones-tablets': phonesBanner,
  'smart-home': homeBanner,
  'tech-accessories': accessoriesBanner,
  wearables: wearablesBanner,
};

async function CategoryContent({ params, searchParams }: CategoryPageProps) {
  await connection();
  const { locale, slug } = await params;
  const messages = locale === 'fa' ? fa : en;
  const db = getDb();
  const category = await db.category.findUnique({
    where: { slug },
    select: { id: true, nameFa: true, nameEn: true },
  });
  if (!category) notFound();
  const title = locale === 'fa' ? category.nameFa : category.nameEn;
  const bannerKey = Object.hasOwn(categoryBanners, slug)
    ? (slug as keyof typeof categoryBanners)
    : null;
  const { page } = await searchParams;

  return (
    <StorefrontReady>
      {bannerKey ? (
        <CategoryBanner
          locale={locale}
          title={title}
          label={messages.navigation.categories}
          description={messages.categories.bannerDescriptions[bannerKey]}
          image={categoryBanners[bannerKey]}
          homeHref={`/${locale}`}
          homeLabel={messages.brand.homeLabel}
          breadcrumbsLabel={messages.categories.breadcrumbs}
          brandLabel={messages.brand.name}
        />
      ) : (
        <>
          <Link
            href={`/${locale}`}
            className={`link link-hover text-sm text-secondary ${productEntry.enter}`}
          >
            {messages.brand.homeLabel}
          </Link>
          <Title as="h1" delay={0.075} className="mt-3">
            {title}
          </Title>
        </>
      )}
      <div className="mt-8">
        <StorefrontLoading
          key={typeof page === 'string' ? page : '1'}
          fallback={<CategoryProductsSkeleton />}
          showPreview={false}
          duration={340}
        >
          <Suspense fallback={null}>
            <CategoryProductList
              categoryId={category.id}
              categoryName={title}
              locale={locale}
              slug={slug}
              page={page}
            />
          </Suspense>
        </StorefrontLoading>
      </div>
    </StorefrontReady>
  );
}

async function CategoryProductList({
  categoryId,
  categoryName,
  locale,
  slug,
  page,
}: {
  categoryId: string;
  categoryName: string;
  locale: string;
  slug: string;
  page: string | string[] | undefined;
}) {
  const messages = locale === 'fa' ? fa : en;
  const db = getDb();
  const where = { categoryId: categoryId, status: 'ACTIVE' as const };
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
      id: true,
      slug: true,
      nameFa: true,
      nameEn: true,
      descriptionFa: true,
      descriptionEn: true,
      images: { orderBy: { position: 'asc' }, take: 1, select: { path: true } },
      variants: {
        where: { isActive: true },
        orderBy: { price: 'asc' },
        select: { price: true, stock: true },
      },
    },
  });

  return (
    <StorefrontReady>
      {products.length ? (
        <ul className={productCardGrid}>
          {products.map((product, index) => {
            const name = locale === 'fa' ? product.nameFa : product.nameEn;
            const description =
              locale === 'fa' ? product.descriptionFa : product.descriptionEn;
            const path = product.images[0]?.path;
            const inStock = product.variants.find(({ stock }) => stock > 0);
            const variant = inStock ?? product.variants[0];
            return (
              <li
                key={product.id}
                className={`min-w-0 ${productEntry.enter}`}
                style={{ transitionDelay: `${Math.min(index, 5) * 55}ms` }}
              >
                <ProductCard
                  href={`/${locale}/products/${encodeURIComponent(product.slug)}`}
                  name={name}
                  category={categoryName}
                  categorySlug={slug}
                  description={description}
                  image={
                    path
                      ? `/api/products/images/${encodeURIComponent(path)}`
                      : null
                  }
                  price={
                    variant
                      ? formatProductPrice(
                          BigInt(variant.price.toFixed(0)),
                          locale,
                        )
                      : undefined
                  }
                  currency={messages.categories.productToman}
                  soldOutLabel={
                    inStock ? undefined : messages.categories.productOutOfStock
                  }
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p
          className={`rounded-box border border-base-300 bg-base-100 p-5 ${productEntry.enter}`}
        >
          {messages.categories.emptyProducts}
        </p>
      )}
      {pageCount > 1 && (
        <Pagination
          page={current}
          pageCount={pageCount}
          pathname={`/${locale}/categories/${encodeURIComponent(slug)}`}
          total={total}
          scroll
          className={`mt-8 ${productEntry.enter} delay-300`}
        />
      )}
    </StorefrontReady>
  );
}

export default function CategoryPage(props: CategoryPageProps) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-[calc(100%_-_40px)] flex-1 py-6 outline-none [--storefront-entry-duration:850ms] lg:w-[calc(100%_-_64px)] lg:py-8"
    >
      <StorefrontLoading fallback={<CategoryPageSkeleton />} duration={340}>
        <Suspense fallback={null}>
          <CategoryContent {...props} />
        </Suspense>
      </StorefrontLoading>
    </main>
  );
}
