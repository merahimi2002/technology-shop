'use client';
import { AdminActionButton } from '@/components/admin/admin-action-button';
import { toast } from 'sonner';
import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { saveHomeCategories } from '@/app/[locale]/admin/home-categories/actions';
import {
  saveHomeProducts,
  saveBestSellers,
} from '@/app/[locale]/admin/home-products/actions';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import {
  ProductRecommendationsEditor,
  type RecommendationOption,
} from './product-recommendations-editor';

export function HomeProductsSkeleton() {
  const t = useTranslations('adminProducts');
  return (
    <div
      role="status"
      className="space-y-4 p-5 motion-reduce:[&_.skeleton]:animate-none"
    >
      <span className="sr-only">{t('loading')}</span>
      <div className="skeleton h-6 w-full max-w-md" />
      <div className="flex flex-wrap gap-2">
        <div className="skeleton h-10 w-56 max-w-full" />
        <div className="skeleton h-10 w-44 max-w-full" />
      </div>
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton h-48 w-40 shrink-0 rounded-box" />
        ))}
      </div>
    </div>
  );
}

export function HomeProductsEditor({
  categories = false,
  bestSellers = false,
  products,
  initial,
}: {
  categories?: boolean;
  bestSellers?: boolean;
  products: RecommendationOption[];
  initial: string[];
}) {
  const t = useTranslations(
    bestSellers
      ? 'bestSellers'
      : categories
        ? 'homeCategories'
        : 'homeProducts',
  );
  const labels = useTranslations('adminProducts');
  const [ids, setIds] = useState(initial);
  const [manual, setManual] = useState(initial.length > 0);
  const [pending, start] = useTransition();
  if (useSkeletonPreview()) return <HomeProductsSkeleton />;
  return (
    <div className="min-w-0 p-4 sm:p-5">
      <fieldset
        disabled={pending}
        className="min-w-0 rounded-box border border-base-content/10 bg-base-100 p-4 sm:p-5"
      >
        <p className="mb-3 text-sm leading-7 text-base-content/75">
          {t('hint')}
        </p>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2 text-sm font-semibold">{t('mode')}</legend>
          {(['automatic', 'manual'] as const).map((mode) => (
            <label
              key={mode}
              className="flex cursor-pointer items-center gap-2 rounded-field border border-base-content/10 px-3 py-2 text-sm has-checked:border-primary/40 has-checked:bg-primary/10"
            >
              <input
                type="radio"
                name="homeDisplayMode"
                value={mode}
                checked={manual === (mode === 'manual')}
                onChange={() => setManual(mode === 'manual')}
                className="radio radio-sm radio-primary"
              />
              {mode === 'manual' ? labels('recommendationManual') : t('auto')}
            </label>
          ))}
        </fieldset>
        {manual && (
          <ProductRecommendationsEditor
            home
            homeAddLabel={bestSellers ? t('add') : undefined}
            categories={categories}
            products={products}
            selected={ids}
            onChange={(next) => setIds(next ?? [])}
          />
        )}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-base-content/10 pt-4">
          <AdminActionButton
            pending={pending}
            pendingLabel={labels('saving')}
            type="button"
            className="btn btn-primary"
            disabled={manual && ids.length === 0}
            onClick={() =>
              start(async () => {
                try {
                  const save = bestSellers
                    ? saveBestSellers
                    : categories
                      ? saveHomeCategories
                      : saveHomeProducts;
                  const outcome = await save(manual ? ids : []);
                  if (outcome === 'saved') {
                    toast.success(t('saved'));
                  } else {
                    toast.error(t(outcome));
                  }
                } catch {
                  toast.error(t('error'));
                }
              })
            }
          >
            {labels('save')}
          </AdminActionButton>
        </div>
      </fieldset>
    </div>
  );
}
