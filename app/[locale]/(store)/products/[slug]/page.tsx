import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense, type ComponentProps } from 'react';
import {
  formatProductPrice,
  ProductCard,
} from '@/components/store/product-card';
import { ProductDetails } from '@/components/store/product-details';
import { ProductDetailsSkeleton } from '@/components/store/product-details-skeleton';
import {
  StorefrontLoading,
  StorefrontReady,
} from '@/components/store/storefront-loading';
import productEntry from '@/components/store/product-entry.module.css';
import { getDb } from '@/lib/db';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';

type Props = PageProps<'/[locale]/products/[slug]'>;

function ProductBreadcrumb({
  locale,
  categorySlug,
  category,
  name,
  labels,
}: {
  locale: string;
  categorySlug: string;
  category: string;
  name: string;
  labels: typeof en.productDetails;
}) {
  return (
    <nav
      aria-label={labels.breadcrumbs}
      className={`breadcrumbs mb-4 text-sm ${productEntry.enter} delay-50`}
    >
      <ol className="flex-wrap">
        <li>
          <Link href={`/${locale}`}>{labels.home}</Link>
        </li>
        <li>
          <Link
            href={`/${locale}/categories/${encodeURIComponent(categorySlug)}`}
          >
            {category}
          </Link>
        </li>
        <li aria-current="page" className="font-semibold text-accent">
          <bdi>{name}</bdi>
        </li>
      </ol>
    </nav>
  );
}

function ProductExtras({
  labels,
  related,
}: {
  labels: typeof en.productDetails;
  related: ComponentProps<typeof ProductCard>[];
}) {
  return (
    <>
      <section
        className={`mx-auto mt-10 max-w-[76rem] border-t border-base-300 pt-7 sm:mt-14 ${productEntry.enter} delay-300`}
      >
        <h2 className="mb-3 text-xl font-bold">{labels.reviews}</h2>
        <p className="rounded-2xl border border-base-300 bg-base-100 px-5 py-5 text-sm text-base-content/70">
          {labels.noReviews}
        </p>
      </section>
      {related.length > 0 && (
        <section
          className={`mx-auto mt-10 max-w-[76rem] sm:mt-12 ${productEntry.enter} delay-[350ms]`}
        >
          <h2 className="mb-4 text-xl font-bold">{labels.related}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {related.map((product) => (
              <li key={product.href} className="min-w-0">
                <ProductCard {...product} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

async function ProductContent({ params }: Pick<Props, 'params'>) {
  const { locale, slug } = await params;
  const persian = locale === 'fa';
  const messages = persian ? fa : en;

  await connection();
  const product = await getDb().product.findUnique({
    where: { slug, status: 'ACTIVE' },
    select: {
      nameFa: true,
      nameEn: true,
      descriptionFa: true,
      descriptionEn: true,
      featuresFa: true,
      featuresEn: true,
      category: { select: { slug: true, nameFa: true, nameEn: true } },
      images: { orderBy: { position: 'asc' }, select: { path: true } },
      variants: {
        where: { isActive: true },
        orderBy: [{ price: 'asc' }, { id: 'asc' }],
        select: {
          id: true,
          nameFa: true,
          nameEn: true,
          colorFa: true,
          colorEn: true,
          colorHex: true,
          coverImagePath: true,
          alternateImagePaths: true,
          price: true,
          stock: true,
        },
      },
    },
  });
  if (!product?.variants.some(({ stock }) => stock > 0)) notFound();
  const category = persian ? product.category.nameFa : product.category.nameEn;
  const name = persian ? product.nameFa : product.nameEn;
  const description = persian ? product.descriptionFa : product.descriptionEn;
  const features = persian ? product.featuresFa : product.featuresEn;
  const initialVariant = product.variants.find(({ stock }) => stock > 0);
  const colorCount = product.variants.filter(
    (variant) =>
      variant.nameFa.trim() === initialVariant?.nameFa.trim() &&
      variant.nameEn.trim() === initialVariant?.nameEn.trim() &&
      (persian ? variant.colorFa : variant.colorEn) &&
      variant.colorHex &&
      /^#[0-9a-f]{6}$/i.test(variant.colorHex),
  ).length;
  const gallery = new Map(
    product.images.map(({ path }) => [
      path,
      `/api/products/images/${encodeURIComponent(path)}`,
    ]),
  );
  const related = await getDb().product.findMany({
    where: {
      slug: { not: slug },
      category: { slug: product.category.slug },
      status: 'ACTIVE',
      variants: { some: { isActive: true, stock: { gt: 0 } } },
    },
    take: 4,
    orderBy: [{ createdAt: 'desc' }, { slug: 'asc' }],
    select: {
      slug: true,
      nameFa: true,
      nameEn: true,
      descriptionFa: true,
      descriptionEn: true,
      images: { orderBy: { position: 'asc' }, take: 1, select: { path: true } },
      variants: {
        where: { isActive: true, stock: { gt: 0 } },
        orderBy: { price: 'asc' },
        take: 1,
        select: { price: true },
      },
    },
  });
  return (
    <StorefrontReady
      preview={
        <ProductDetailsSkeleton
          imageCount={gallery.size}
          colorCount={colorCount}
          featureCount={features.length}
          relatedCount={related.length}
          hasDescription={Boolean(description)}
        />
      }
    >
      <ProductDetails
        key={slug}
        name={name}
        description={description}
        features={features}
        images={Array.from(gallery.values())}
        variants={product.variants.map(
          ({
            id,
            nameFa,
            nameEn,
            price,
            stock,
            colorFa,
            colorEn,
            colorHex,
            coverImagePath,
            alternateImagePaths,
          }) => {
            const colorName = persian ? colorFa : colorEn;
            const variantImages = [coverImagePath, ...alternateImagePaths]
              .map((path) => (path ? gallery.get(path) : undefined))
              .filter((url): url is string => Boolean(url));
            return {
              id,
              modelKey: JSON.stringify([nameFa.trim(), nameEn.trim()]),
              name: persian ? nameFa : nameEn,
              price: formatProductPrice(BigInt(price.toFixed(0)), locale),
              available: stock > 0,
              color:
                colorName && colorHex && /^#[0-9a-f]{6}$/i.test(colorHex)
                  ? { name: colorName, hex: colorHex }
                  : undefined,
              images: variantImages,
            };
          },
        )}
        currency={messages.categories.productToman}
        breadcrumb={
          <ProductBreadcrumb
            locale={locale}
            category={category}
            categorySlug={product.category.slug}
            name={name}
            labels={messages.productDetails}
          />
        }
      />
      <ProductExtras
        labels={messages.productDetails}
        related={related.map((item) => ({
          href: `/${locale}/products/${encodeURIComponent(item.slug)}`,
          name: persian ? item.nameFa : item.nameEn,
          category,
          categorySlug: product.category.slug,
          description: persian ? item.descriptionFa : item.descriptionEn,
          image: item.images[0]
            ? `/api/products/images/${encodeURIComponent(item.images[0].path)}`
            : undefined,
          price: item.variants[0]
            ? formatProductPrice(
                BigInt(item.variants[0].price.toFixed(0)),
                locale,
              )
            : undefined,
          currency: messages.categories.productToman,
        }))}
      />
    </StorefrontReady>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-[calc(100%_-_40px)] py-8 outline-none lg:w-[calc(100%_-_64px)] lg:py-10"
    >
      <StorefrontLoading fallback={<ProductDetailsSkeleton />}>
        <Suspense fallback={null}>
          <ProductContent params={params} />
        </Suspense>
      </StorefrontLoading>
    </main>
  );
}
