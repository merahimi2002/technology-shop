import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense, type ComponentProps } from 'react';
import {
  CatalogProductCard,
  catalogProductCardSelect,
} from '@/components/store/catalog-product-card';
import { formatProductDiscount, formatProductPrice } from '@/lib/product-price';
import { ProductDetails } from '@/components/store/product-details';
import { ProductDetailsSkeleton } from '@/components/store/product-details-skeleton';
import { ProductInformation } from '@/components/store/product-information';
import { ProductReviews } from '@/components/store/product-reviews';
import { ProductQuestions } from '@/components/store/product-questions';
import {
  StorefrontLoading,
  StorefrontReady,
} from '@/components/store/storefront-loading';
import { HomeMotion, HomeItem } from '@/components/store/home-motion';
import productEntry from '@/components/store/product-entry.module.css';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/session';
import { readProductSpecification } from '@/lib/product-specification';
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
  related: ComponentProps<typeof CatalogProductCard>[];
}) {
  return (
    related.length > 0 && (
      <section
        className={`mx-auto mt-10 max-w-[76rem] sm:mt-12 ${productEntry.enter} delay-[350ms]`}
      >
        <h2 className="mb-4 text-xl font-bold">{labels.related}</h2>
        <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {related.map((product) => (
            <HomeItem
              effect="grid"
              key={product.product.id}
              className="min-w-0"
            >
              <CatalogProductCard {...product} />
            </HomeItem>
          ))}
        </ul>
      </section>
    )
  );
}

async function ProductContent({ params, searchParams }: Props) {
  const [{ locale, slug }, query] = await Promise.all([params, searchParams]);
  const persian = locale === 'fa';
  const messages = persian ? fa : en;

  await connection();
  const db = getDb();
  const productQuery = db.product.findUnique({
    where: { slug, status: 'ACTIVE' },
    select: {
      id: true,
      nameFa: true,
      nameEn: true,
      descriptionFa: true,
      descriptionEn: true,
      featuresFa: true,
      featuresEn: true,
      rating: true,
      ratingIsSample: true,
      ratingSource: true,
      showWhenOutOfStock: true,
      useManualRecommendations: true,
      recommendations: {
        orderBy: { position: 'asc' },
        select: { recommendedProductId: true },
      },
      category: {
        select: { id: true, slug: true, nameFa: true, nameEn: true },
      },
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
          originalPrice: true,
          stock: true,
        },
      },
    },
  });
  const [product, user] = await Promise.all([productQuery, getCurrentUser()]);
  if (
    !product?.variants.length ||
    (!product.showWhenOutOfStock &&
      !product.variants.some(({ stock }) => stock > 0))
  )
    notFound();
  const category = persian ? product.category.nameFa : product.category.nameEn;
  const name = persian ? product.nameFa : product.nameEn;
  const description = persian ? product.descriptionFa : product.descriptionEn;
  const features = persian ? product.featuresFa : product.featuresEn;
  const highlights = features
    .map(readProductSpecification)
    .filter(({ title }) => !title)
    .map(({ value }) => value);
  const initialVariant =
    product.variants.find(({ stock }) => stock > 0) ?? product.variants[0];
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
  const recommendationIds = product.recommendations.map(
    ({ recommendedProductId }) => recommendedProductId,
  );
  const userId = user?.id;
  const [relatedCandidates, reviews, questions, ownReview] = await Promise.all([
    db.product.findMany({
      where: {
        slug: { not: slug },
        status: 'ACTIVE',
        ...(product.useManualRecommendations
          ? {
              id: { in: recommendationIds },
              variants: { some: { isActive: true } },
              OR: [
                { showWhenOutOfStock: true },
                { variants: { some: { isActive: true, stock: { gt: 0 } } } },
              ],
            }
          : {
              categoryId: product.category.id,
              variants: { some: { isActive: true, stock: { gt: 0 } } },
            }),
      },
      take: 4,
      orderBy: [{ createdAt: 'desc' }, { slug: 'asc' }],
      select: {
        ...catalogProductCardSelect,
        category: { select: { slug: true, nameFa: true, nameEn: true } },
      },
    }),
    db.productReview.findMany({
      where: { productId: product.id, approvedAt: { not: null } },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      select: {
        id: true,
        rating: true,
        body: true,
        title: true,
        createdAt: true,
        user: { select: { name: true, image: true, disabledAt: true } },
      },
    }),
    db.productQuestion.findMany({
      where: {
        productId: product.id,
        OR: [{ approvedAt: { not: null } }, ...(userId ? [{ userId }] : [])],
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      select: {
        id: true,
        title: true,
        body: true,
        createdAt: true,
        answer: true,
        userId: true,
        approvedAt: true,
        rejectedAt: true,
        user: { select: { name: true, image: true, disabledAt: true } },
      },
    }),
    userId
      ? db.productReview.findUnique({
          where: { productId_userId: { productId: product.id, userId } },
          select: { approvedAt: true, rejectedAt: true },
        })
      : null,
  ]);
  const related = product.useManualRecommendations
    ? recommendationIds.flatMap((id) =>
        relatedCandidates.filter((candidate) => candidate.id === id),
      )
    : relatedCandidates;
  const customerRating = reviews.length
    ? Math.round(
        (reviews.reduce((sum, review) => sum + review.rating, 0) * 100) /
          reviews.length,
      ) / 100
    : undefined;
  const manualRating = product.ratingIsSample
    ? undefined
    : product.rating?.toNumber();
  const rating =
    product.ratingSource === 'MANUAL'
      ? manualRating
      : product.ratingSource === 'CUSTOMER'
        ? customerRating
        : (customerRating ?? manualRating);
  const accountUrl = (tab: 'reviews' | 'questions') =>
    `/${locale}/account?${new URLSearchParams({ callbackUrl: `/${locale}/products/${encodeURIComponent(slug)}?tab=${tab}#customer-reviews` })}`;
  return (
    <StorefrontReady
      preview={
        <ProductDetailsSkeleton
          imageCount={gallery.size}
          colorCount={colorCount}
          featureCount={highlights.length}
          relatedCount={related.length}
        />
      }
    >
      <ProductDetails
        key={slug}
        href={`/${locale}/products/${encodeURIComponent(slug)}`}
        name={name}
        rating={rating}
        features={highlights}
        images={Array.from(gallery.values())}
        variants={product.variants.map(
          ({
            id,
            nameFa,
            nameEn,
            price,
            originalPrice,
            stock,
            colorFa,
            colorEn,
            colorHex,
            coverImagePath,
            alternateImagePaths,
          }) => {
            const colorName = persian ? colorFa : colorEn;
            const priceRials = BigInt(price.toFixed(0));
            const originalPriceRials = originalPrice
              ? BigInt(originalPrice.toFixed(0))
              : null;
            const variantImages = [coverImagePath, ...alternateImagePaths]
              .map((path) => (path ? gallery.get(path) : undefined))
              .filter((url): url is string => Boolean(url));
            return {
              id,
              modelKey: JSON.stringify([nameFa.trim(), nameEn.trim()]),
              name: persian ? nameFa : nameEn,
              price: formatProductPrice(priceRials, locale),
              originalPrice:
                originalPriceRials === null
                  ? undefined
                  : formatProductPrice(originalPriceRials, locale),
              discount:
                originalPriceRials === null
                  ? undefined
                  : formatProductDiscount(
                      priceRials,
                      originalPriceRials,
                      locale,
                    ),
              available: stock > 0,
              colorName,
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
      <ProductInformation
        key={`information-${slug}`}
        description={description}
        features={features}
        labels={messages.productDetails}
        initialTab={
          query.tab === 'questions' || query.tab === 'reviews'
            ? query.tab
            : 'overview'
        }
        reviews={
          <ProductReviews
            locale={locale}
            productId={product.id}
            reviews={reviews.map(({ user, ...review }) => ({
              ...review,
              user: {
                name: user.name,
                image:
                  !user.disabledAt &&
                  user.image?.startsWith('data:image/webp;base64,')
                    ? `/api/products/reviews/${encodeURIComponent(review.id)}/avatar`
                    : null,
              },
            }))}
            ownReview={
              ownReview
                ? ownReview.approvedAt
                  ? 'approved'
                  : ownReview.rejectedAt
                    ? 'rejected'
                    : 'pending'
                : null
            }
            accountHref={user?.id ? undefined : accountUrl('reviews')}
          />
        }
        questions={
          <ProductQuestions
            locale={locale}
            productId={product.id}
            questions={questions.map(
              ({
                user,
                userId: authorId,
                approvedAt,
                rejectedAt,
                answer,
                ...question
              }) => ({
                ...question,
                answer: approvedAt ? answer : null,
                status:
                  authorId === userId
                    ? approvedAt
                      ? 'approved'
                      : rejectedAt
                        ? 'rejected'
                        : 'pending'
                    : undefined,
                user: {
                  name: user.name,
                  image:
                    approvedAt &&
                    !user.disabledAt &&
                    user.image?.startsWith('data:image/webp;base64,')
                      ? `/api/products/questions/${encodeURIComponent(question.id)}/avatar`
                      : null,
                },
              }),
            )}
            accountHref={userId ? undefined : accountUrl('questions')}
          />
        }
      />
      <ProductExtras
        labels={messages.productDetails}
        related={related.map((item) => ({
          product: item,
          locale,
          category: persian ? item.category.nameFa : item.category.nameEn,
          categorySlug: item.category.slug,
        }))}
      />
    </StorefrontReady>
  );
}

export default function ProductPage({ params, searchParams }: Props) {
  return (
    <main
      id="main-content"
      data-product-motion
      tabIndex={-1}
      className="mx-auto w-[calc(100%_-_40px)] py-8 outline-none lg:w-[calc(100%_-_64px)] lg:py-10"
    >
      <HomeMotion>
        <StorefrontLoading fallback={<ProductDetailsSkeleton />}>
          <Suspense fallback={null}>
            <ProductContent params={params} searchParams={searchParams} />
          </Suspense>
        </StorefrontLoading>
      </HomeMotion>
    </main>
  );
}
