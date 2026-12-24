import type { CSSProperties } from 'react';
import { Star } from 'lucide-react';
import Link from 'next/link';
import { ImagePreview } from '@/components/ui/image-preview';
import { ProductCardActions } from './product-card-actions';
import { SoldOutStamp } from './sold-out-stamp';
import type { StorefrontSelection } from './storefront-selections';

const categoryLights: Record<string, string> = {
  'tech-accessories': 'var(--color-info)',
  'headphones-speakers': 'var(--color-accent)',
  'phones-tablets': 'var(--color-secondary)',
  gaming: 'var(--color-warning)',
  'monitors-displays': 'var(--color-success)',
};

type ProductCardProps = {
  href: string;
  name: string;
  category: string;
  categorySlug: string;
  description: string;
  image?: string | null;
  price?: string;
  originalPrice?: string;
  discount?: string;
  rating?: { value: string; label: string };
  currency: string;
  soldOutLabel?: string;
  allowSoldOutLink?: boolean;
  cartVariant?: Pick<StorefrontSelection, 'variant' | 'image'>;
};

export function ProductCard({
  href,
  name,
  category,
  categorySlug,
  description,
  image,
  price,
  originalPrice,
  discount,
  rating,
  currency,
  soldOutLabel,
  allowSoldOutLink,
  cartVariant,
}: ProductCardProps) {
  const light = Object.hasOwn(categoryLights, categorySlug)
    ? categoryLights[categorySlug]
    : 'var(--color-primary)';

  return (
    <article
      style={{ '--product-light': light } as CSSProperties}
      className={`card relative h-full overflow-hidden rounded-3xl border border-base-300 text-base-content shadow-lg shadow-base-content/8 dark:border-white/10 dark:text-white dark:shadow-black/25 ${soldOutLabel ? '' : 'group/card motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1'}`}
    >
      {(!soldOutLabel || allowSoldOutLink) && (
        <Link
          href={href}
          className="absolute inset-0 z-10 rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <span className="sr-only">{name}</span>
        </Link>
      )}
      <div
        className={`flex flex-1 flex-col bg-base-100 dark:bg-[#15171f] ${soldOutLabel ? 'opacity-65 grayscale' : ''}`}
      >
        <div className="relative aspect-[5/4] shrink-0 isolate overflow-hidden bg-base-200 dark:bg-[#101119]">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_51%,color-mix(in_srgb,var(--product-light)_34%,transparent),transparent_74%)] dark:bg-[radial-gradient(ellipse_at_50%_51%,color-mix(in_srgb,var(--product-light)_72%,transparent),transparent_69%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] bg-size-[22px_22px] opacity-[0.07] mask-[radial-gradient(ellipse_at_center,#000,transparent_74%)]"
          />
          <div
            aria-hidden="true"
            data-reveal-ring
            className="absolute -start-10 bottom-5 size-28 rounded-full border border-current opacity-15 dark:opacity-20 [li:nth-child(3n+2)_&]:-start-5 [li:nth-child(3n+2)_&]:bottom-[55%] [li:nth-child(3n+3)_&]:start-[18%] [li:nth-child(3n+3)_&]:-bottom-12"
          />
          <div
            aria-hidden="true"
            data-reveal-ring
            className="absolute -end-4 top-[27%] size-20 rounded-full border border-current opacity-15 dark:opacity-20 [li:nth-child(3n+2)_&]:end-4 [li:nth-child(3n+2)_&]:top-[69%] [li:nth-child(3n+3)_&]:end-[19%] [li:nth-child(3n+3)_&]:-top-8"
          />
          <div
            aria-hidden="true"
            data-reveal-art
            className="absolute inset-x-[13%] top-[17%] bottom-[10%] drop-shadow-[0_16px_14px_#0003] motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover/card:scale-105 dark:drop-shadow-[0_16px_14px_#0008] [&>span]:grid-rows-[minmax(0,1fr)] [&>span]:bg-transparent"
          >
            <ImagePreview image={image} size={400} />
          </div>
          {discount && (
            <span
              data-reveal-discount
              className="absolute start-3 top-0 min-w-16 rounded-b-xl bg-linear-to-br from-[color-mix(in_srgb,var(--color-accent)_78%,black)] to-[color-mix(in_srgb,var(--color-accent)_44%,black)] px-4 py-1.5 text-center text-xs font-bold text-white shadow-md"
            >
              {discount}
            </span>
          )}
        </div>
        <div
          data-reveal-detail
          className="card-body relative -mt-3 gap-2 rounded-t-2xl border-t border-base-300 bg-linear-to-b from-base-100 to-base-200/50 px-5 pt-4 pb-5 text-start dark:border-white/15 dark:from-[#2c2e38] dark:to-[#15171f]"
        >
          <p className="grow-0 text-xs font-semibold text-secondary">
            {category}
          </p>
          <h2 className="text-lg leading-snug font-bold wrap-anywhere">
            <bdi>{name}</bdi>
          </h2>
          {description && (
            <p className="line-clamp-2 grow-0 text-sm leading-relaxed text-base-content/75 dark:text-white/75">
              {description}
            </p>
          )}
          {(price || rating) && (
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-current/10 pt-3">
              {price && (
                <div className="min-w-0 space-y-1">
                  {originalPrice && (
                    <del className="block text-xs font-medium text-base-content/65 tabular-nums dark:text-white/65">
                      <bdi>{originalPrice}</bdi> {currency}
                    </del>
                  )}
                  <p className="flex min-w-0 grow-0 flex-wrap items-center gap-x-1.5 text-primary">
                    <bdi className="text-xl leading-none font-extrabold wrap-anywhere tabular-nums">
                      {price}
                    </bdi>
                    <span className="text-xs leading-none font-medium">
                      {currency}
                    </span>
                  </p>
                </div>
              )}
              {rating && (
                <span className="ms-auto inline-flex items-center gap-1 text-sm leading-none font-bold tabular-nums">
                  <Star
                    aria-hidden="true"
                    size={16}
                    className="fill-warning text-warning"
                  />
                  <span aria-hidden="true">{rating.value}</span>
                  <span className="sr-only">{rating.label}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      <ProductCardActions
        product={{ href, name, image }}
        cartVariant={cartVariant}
        soldOut={Boolean(soldOutLabel)}
      />
      {soldOutLabel && (
        <div className="pointer-events-none absolute inset-x-0 top-0 grid aspect-[5/4] place-items-center px-5">
          <SoldOutStamp label={soldOutLabel} />
        </div>
      )}
    </article>
  );
}

export { formatProductPrice } from '@/lib/product-price';
