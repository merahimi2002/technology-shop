'use client';

import { useTranslations } from 'next-intl';
import { ProductCardSkeleton } from './product-card-skeleton';

export const productDetailsGrid =
  'grid items-start gap-7 lg:grid-cols-[minmax(0,1.14fr)_minmax(0,1fr)] lg:gap-10';

type SkeletonProps = {
  imageCount?: number;
  colorCount?: number;
  featureCount?: number;
  relatedCount?: number;
  hasDescription?: boolean;
};

export function ProductDetailsSkeleton({
  imageCount = 4,
  colorCount = 2,
  featureCount = 3,
  relatedCount = 4,
  hasDescription = true,
}: SkeletonProps) {
  const t = useTranslations('productDetails');

  return (
    <div
      role="status"
      aria-busy="true"
      className="motion-reduce:[&_.skeleton]:animate-none"
    >
      <span className="sr-only">{t('loading')}</span>
      <div aria-hidden="true">
        <div className={productDetailsGrid}>
          <div className="min-w-0">
            <div className="skeleton aspect-square rounded-3xl border border-base-300" />
            {imageCount > 1 && (
              <div className="mt-4 flex gap-2 overflow-hidden p-1">
                {Array.from({ length: imageCount }, (_, index) => (
                  <div
                    key={index}
                    className="skeleton size-18 shrink-0 rounded-xl sm:size-22"
                  />
                ))}
              </div>
            )}
          </div>
          <div className="min-w-0 py-1 lg:py-3">
            <div className="mb-4 flex items-center gap-2 py-2">
              <div className="skeleton h-4 w-10" />
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-4 w-32" />
            </div>
            <div className="skeleton h-10 w-4/5 lg:h-12" />
            <div className="skeleton mt-4 h-6 w-40 sm:h-8" />
            {hasDescription && (
              <div className="mt-5 space-y-3 py-1">
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-2/3" />
              </div>
            )}
            {colorCount > 0 && (
              <div className="mt-6">
                <div className="skeleton h-5 w-10" />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {Array.from({ length: colorCount }, (_, index) => (
                    <div key={index} className="skeleton size-9 rounded-full" />
                  ))}
                  <div className="skeleton h-4 w-16" />
                </div>
              </div>
            )}
            <div className="mt-6 border-t border-base-300 pt-5">
              <div className="skeleton mb-2 h-5 w-12" />
              <div className="skeleton h-8 w-28 rounded-field" />
            </div>
            {featureCount > 0 && (
              <div className="mt-7 border-t border-base-300 pt-5">
                <div className="skeleton mb-3 h-5 w-28" />
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: featureCount }, (_, index) => (
                    <div
                      key={index}
                      className="skeleton h-9 w-24 rounded-field"
                    />
                  ))}
                </div>
              </div>
            )}
            <div className="mt-6 flex items-center gap-3">
              <div className="skeleton h-12 w-36 rounded-full" />
              <div className="skeleton size-12 rounded-full" />
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-[76rem] border-t border-base-300 pt-7 sm:mt-14">
          <div className="skeleton mb-3 h-7 w-40" />
          <div className="skeleton h-16 w-full rounded-2xl" />
        </div>
        {relatedCount > 0 && (
          <div className="mx-auto mt-10 max-w-[76rem] sm:mt-12">
            <div className="skeleton mb-4 h-7 w-40" />
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: relatedCount }, (_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
