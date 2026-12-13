'use client';

import { useTranslations } from 'next-intl';
import { ProductCardSkeleton, productCardGrid } from './product-card-skeleton';

export function CategoryProductsSkeleton({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const t = useTranslations('categories');
  return (
    <div
      role={embedded ? undefined : 'status'}
      aria-busy={embedded ? undefined : true}
      className="motion-reduce:[&_.skeleton]:animate-none"
    >
      {!embedded && <span className="sr-only">{t('loadingProducts')}</span>}
      <div aria-hidden="true" className={productCardGrid}>
        {Array.from({ length: 4 }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export function CategoryPageSkeleton() {
  const t = useTranslations('categories');
  return (
    <div
      role="status"
      aria-busy="true"
      className="motion-reduce:[&_.skeleton]:animate-none"
    >
      <span className="sr-only">{t('loadingCategory')}</span>
      <div aria-hidden="true">
        <div className="relative mx-auto w-[calc(100%_-_64px)] overflow-hidden rounded-box bg-base-100 [@media(max-width:1023px)]:w-[calc(100%_-_40px)]">
          <div className="skeleton aspect-[3/1] w-full rounded-none" />
          <div className="absolute inset-x-5 bottom-28 space-y-3 sm:inset-x-8 lg:inset-x-10 lg:bottom-8">
            <div className="skeleton h-4 w-20 bg-base-content/10" />
            <div className="skeleton h-8 w-2/5 max-w-64 bg-base-content/10" />
          </div>
          <div className="space-y-3 px-5 pt-3 pb-5 sm:px-8 lg:hidden">
            <div className="skeleton h-8 w-36 rounded-box" />
            <div className="skeleton h-4 w-4/5" />
            <div className="skeleton h-4 w-3/5" />
          </div>
        </div>
        <div className="mx-auto mt-6 max-w-[90rem] px-5 pb-16 sm:px-8 lg:mt-8 lg:px-16 lg:pb-24">
          <CategoryProductsSkeleton embedded />
        </div>
      </div>
    </div>
  );
}
