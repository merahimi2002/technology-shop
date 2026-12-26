import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import { ArrowLeft, Trophy } from 'lucide-react';
import { createTranslator } from 'next-intl';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';
import { GradientButton } from '@/components/gradient-button';
import { Subtitle } from '@/components/subtitle';
import { Title } from '@/components/title';
import { ImagePreview } from '@/components/ui/image-preview';
import { ZIGZAG_COUNT, type BestSellerSelection } from '@/lib/home-products';
import { getBestSellers, getBestSellerSettings } from '@/lib/best-sellers';
import { cn } from '@/lib/utils';
import { getCatalogProductCardProps } from './catalog-product-card';
import { ProductCardActions } from './product-card-actions';

import { StorefrontLoading, StorefrontReady } from './storefront-loading';
import { StorefrontRetry } from './storefront-retry';
import { HomeItem, HomeTexture } from './home-motion';

const grid = 'grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3';
function featuredPosition(index: number, count: number, zigzag = false) {
  if (index === 0 && count > 1) return 'sm:row-span-2';
  if (zigzag && count === ZIGZAG_COUNT && index === count - 1)
    return 'sm:row-span-2 sm:row-start-4 sm:col-start-2 xl:row-start-3 xl:col-start-3';
  return null;
}
function Skeleton({
  label,
  count = 5,
  zigzag = false,
}: {
  label: string;
  count?: number;
  zigzag?: boolean;
}) {
  return (
    <div
      role="status"
      className={cn(
        grid,
        count === 1 && 'sm:grid-cols-1 xl:grid-cols-1',
        'motion-reduce:[&_.skeleton]:animate-none',
      )}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => {
        const position = featuredPosition(i, count, zigzag);
        return (
          <div
            key={i}
            aria-hidden
            className={cn(
              'flex min-w-0 items-center gap-3 rounded-3xl border border-base-content/10 bg-base-100 p-4 shadow-sm',
              position,
              position && 'flex-col items-stretch p-5',
            )}
          >
            <div
              className={cn(
                'skeleton aspect-square w-[34%] max-w-36 shrink-0 rounded-2xl',
                position && 'aspect-auto min-h-52 w-full max-w-none flex-1',
              )}
            />
            <div className="flex w-full min-w-0 items-center gap-2">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="skeleton h-3 w-2/5" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-5 w-1/2" />
              </div>
              <div className="flex w-10 shrink-0 flex-col items-center gap-4 py-2">
                {[0, 1, 2].map((n) => (
                  <div key={n} className="skeleton size-6 rounded-full" />
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

async function PublishedSkeleton({ label }: { label: string }) {
  await connection();
  const settings = await getBestSellerSettings().catch(() => null);
  const zigzag = settings?.bestSellerLayout === 2;
  return (
    <Skeleton
      label={label}
      zigzag={zigzag}
      count={zigzag ? ZIGZAG_COUNT : settings?.bestSellerIds.length || 5}
    />
  );
}
async function List({
  locale,
  suffix = '',
  preview,
}: {
  locale: 'fa' | 'en';
  suffix?: string;
  preview?: BestSellerSelection;
}) {
  await connection();
  const t = createTranslator({
    messages: locale === 'fa' ? fa : en,
    locale,
    namespace: 'bestSellers',
  });
  const result = await getBestSellers(preview).catch(() => null);
  if (!result?.products.length)
    return (
      <StorefrontReady>
        {result ? (
          <p>{t('empty')}</p>
        ) : (
          <StorefrontRetry message={t('unavailable')} />
        )}
      </StorefrontReady>
    );
  const { products, zigzag } = result;
  const digits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  return (
    <StorefrontReady
      preview={
        <Skeleton
          label={t('loading')}
          count={products.length}
          zigzag={zigzag}
        />
      }
    >
      <ol
        className={cn(
          grid,
          products.length === 1 && 'sm:grid-cols-1 xl:grid-cols-1',
        )}
        aria-labelledby={'best-sellers-title' + suffix}
      >
        {products.map((product, index) => {
          const ranked =
            index <
            (result.rankedCount ?? (result.ranked ? products.length : 0));
          const lead = featuredPosition(index, products.length, zigzag);
          const card = getCatalogProductCardProps({
            product,
            locale,
            category:
              locale === 'fa'
                ? product.category.nameFa
                : product.category.nameEn,
            categorySlug: product.category.slug,
          });
          const clickable = !card.soldOutLabel || card.allowSoldOutLink;
          return (
            <HomeItem
              effect="bestseller"
              key={product.id}
              className={cn(
                'group relative isolate flex min-w-0 items-center gap-3 overflow-hidden rounded-3xl border border-base-content/10 bg-base-100 p-4 shadow-sm motion-safe:transition-colors hover:border-primary/40',
                lead,
                lead &&
                  'flex-col items-stretch bg-linear-to-br from-primary/10 via-base-100 to-secondary/10 p-5',
              )}
              delay={Math.min(index, 5) * 55}
            >
              <div
                className={cn(
                  'relative grid aspect-square w-[34%] max-w-36 shrink-0 place-items-center rounded-2xl bg-radial from-primary/15 to-transparent',

                  lead && 'aspect-auto min-h-52 w-full max-w-none flex-1',
                )}
              >
                {ranked && (
                  <span
                    data-reveal-rank
                    className="absolute start-0 top-0 text-3xl font-black tabular-nums text-primary"
                    aria-label={t('rank', { rank: index + 1 })}
                  >
                    {digits.format(index + 1)}
                  </span>
                )}
                <div
                  data-reveal-art
                  className={cn(
                    'absolute inset-1 drop-shadow-lg motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105 [&>span]:bg-transparent',
                    ranked && 'top-8',
                    lead && 'inset-x-5 [&>span]:grid-rows-[minmax(0,1fr)]',
                  )}
                >
                  <ImagePreview image={card.image} size={lead ? 420 : 200} />
                </div>
              </div>
              <div
                data-reveal-detail
                className="flex min-w-0 w-full items-center gap-2"
              >
                <div className="min-w-0 flex-1 space-y-2 text-start">
                  <p className="text-xs font-medium text-secondary">
                    {card.category}
                  </p>
                  <h3
                    className={cn(
                      'line-clamp-2 text-sm leading-6 font-bold wrap-anywhere',
                      lead && 'text-lg',
                    )}
                  >
                    {clickable ? (
                      <Link
                        href={card.href}
                        className="after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary"
                      >
                        {card.name}
                      </Link>
                    ) : (
                      card.name
                    )}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    {card.soldOutLabel ? (
                      <span className="badge badge-neutral badge-soft">
                        {card.soldOutLabel}
                      </span>
                    ) : (
                      <>
                        {card.discount && (
                          <span className="badge badge-sm border-0 bg-linear-to-br from-[color-mix(in_srgb,var(--color-accent)_78%,black)] to-[color-mix(in_srgb,var(--color-accent)_44%,black)] font-bold text-white">
                            {card.discount}
                          </span>
                        )}
                        {card.originalPrice && (
                          <del className="text-xs text-base-content/55">
                            {card.originalPrice}
                          </del>
                        )}
                        <span className="inline-flex flex-wrap items-baseline gap-1 text-primary">
                          <bdi className="text-lg font-extrabold wrap-anywhere tabular-nums">
                            {card.price}
                          </bdi>
                          <span className="text-xs">{card.currency}</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <ProductCardActions
                  vertical

                  product={{
                    href: card.href,
                    name: card.name,
                    image: card.image,
                  }}
                  cartVariant={card.cartVariant}
                  soldOut={Boolean(card.soldOutLabel)}
                />
              </div>
            </HomeItem>
          );
        })}
      </ol>
    </StorefrontReady>
  );
}

export async function BestSellers({
  params,
  title,
  embedded = false,
  suffix = '',
  preview,
}: Pick<PageProps<'/[locale]'>, 'params'> & {
  title?: string;
  embedded?: boolean;
  suffix?: string;
  preview?: BestSellerSelection;
}) {
  const locale = (await params).locale === 'fa' ? 'fa' : 'en';
  const t = createTranslator({ messages: locale === 'fa' ? fa : en, locale });
  return (
    <section
      id={'best-sellers' + suffix}
      aria-describedby={'best-sellers-subtitle' + suffix}
      aria-labelledby={'best-sellers-title' + suffix}
      className="mx-auto max-w-[90rem] scroll-mt-48 px-5 pb-16 text-start [--storefront-entry-duration:280ms] sm:px-8 lg:px-16 lg:pb-24"
    >
      <div className="relative isolate rounded-[2rem] border border-primary/15 bg-base-100 bg-linear-to-br from-primary/10 via-base-200/50 to-secondary/10 p-3 sm:p-6 lg:p-8">
        {(!preview || embedded) && <HomeTexture pattern="cubes" />}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <header>
            <Subtitle
              id={'best-sellers-subtitle' + suffix}
              icon={<Trophy />}
              delay={0.52}
              className="mb-4 text-xs sm:mb-[27px] sm:text-sm"
            >
              {t('bestSellers.storeSubtitle')}
            </Subtitle>
            <Title id={'best-sellers-title' + suffix} delay={0.58}>
              {title || t('bestSellers.title')}
            </Title>
          </header>
          <GradientButton
            href={'/' + locale + '/products'}
            icon={<ArrowLeft />}
          >
            {t('navigation.allProducts')}
          </GradientButton>
        </div>
        <StorefrontLoading
          fallback={
            preview ? (
              <Skeleton
                label={t('bestSellers.loading')}
                zigzag={preview.layout === 2}
                count={
                  preview.layout === 2 ? ZIGZAG_COUNT : preview.ids.length || 5
                }
              />
            ) : (
              <Suspense
                fallback={<Skeleton label={t('bestSellers.loading')} />}
              >
                <PublishedSkeleton label={t('bestSellers.loading')} />
              </Suspense>
            )
          }
        >
          <Suspense fallback={null}>
            <List locale={locale} suffix={suffix} preview={preview} />
          </Suspense>
        </StorefrontLoading>
      </div>
    </section>
  );
}
