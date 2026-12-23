'use client';
import { SHOWCASE_LIMIT } from '@/lib/home-products';
import { FormError } from '@/components/ui/form-error';
import { RequiredFieldLabel } from '@/components/store/required-field-label';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { AdminActionButton } from '@/components/admin/admin-action-button';
import { toast } from 'sonner';
import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { saveHomeCategories } from '@/app/[locale]/admin/home-categories/actions';
import {
  saveShowcase,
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
  showcase,
  slots,
  categories = false,
  bestSellers = false,
  products,
  initial,
}: {
  showcase?: RecommendationOption[];
  slots?: { category: string; ids: string[] }[];
  categories?: boolean;
  bestSellers?: boolean;
  products: (RecommendationOption & { categoryId?: string })[];
  initial: string[];
}) {
  const locale = useLocale();
  const t = useTranslations(
    showcase
      ? 'showcase'
      : bestSellers
        ? 'bestSellers'
        : categories
          ? 'homeCategories'
          : 'homeProducts',
  );
  const labels = useTranslations('adminProducts');
  const [drafts, setDrafts] = useState(() =>
    (slots ?? [{ category: '', ids: initial }]).map((slot) => ({
      ...slot,
      manual: slot.ids.length > 0,
    })),
  );
  const duplicate =
    drafts.length === 2 && drafts[0].category === drafts[1].category;
  const invalid =
    !drafts.length ||
    duplicate ||
    drafts.some((d) => d.manual && !d.ids.length);
  const [pending, start] = useTransition();
  if (useSkeletonPreview()) return <HomeProductsSkeleton />;
  return (
    <div className="min-w-0 p-4 sm:p-5">
      <fieldset
        disabled={pending}
        className="min-w-0 rounded-box border border-base-content/10 bg-base-100 p-4 sm:p-5"
      >
        {drafts.map(({ category, ids, manual }, index) => {
          function update(change: Partial<(typeof drafts)[number]>) {
            setDrafts((prev) =>
              prev.map((d, i) => (i === index ? { ...d, ...change } : d)),
            );
          }
          return (
            <fieldset
              key={index}
              className="min-w-0 not-first:mt-6 not-first:border-t not-first:border-base-content/10 not-first:pt-5"
            >
              {showcase && (
                <legend className="badge badge-soft badge-accent mb-2">
                  {t(index === 0 ? 'first' : 'second')}
                </legend>
              )}
              {showcase && (
                <div className="fieldset mb-3 min-w-0 max-w-md">
                  <span className="fieldset-legend">
                    <RequiredFieldLabel>{t('category')}</RequiredFieldLabel>
                  </span>
                  <SearchableSelect
                    required
                    label={t('category')}
                    value={category}
                    options={showcase.map((item) => ({
                      value: item.id,
                      label: locale === 'fa' ? item.nameFa : item.nameEn,
                      keywords: locale === 'fa' ? item.nameEn : item.nameFa,
                    }))}
                    onChange={(categoryId) => {
                      update({ category: categoryId, ids: [] });
                    }}
                  />
                </div>
              )}
              <p className="mb-3 text-sm leading-7 text-base-content/75">
                {t('hint')}
              </p>
              <fieldset className="flex flex-wrap gap-2">
                <legend className="mb-2 text-sm font-semibold">
                  {t('mode')}
                </legend>
                {(['automatic', 'manual'] as const).map((mode) => (
                  <label
                    key={mode}
                    className="flex cursor-pointer items-center gap-2 rounded-field border border-base-content/10 px-3 py-2 text-sm has-checked:border-primary/40 has-checked:bg-primary/10"
                  >
                    <input
                      type="radio"
                      name={
                        showcase ? `showcaseMode-${index}` : 'homeDisplayMode'
                      }
                      value={mode}
                      checked={manual === (mode === 'manual')}
                      onChange={() => update({ manual: mode === 'manual' })}
                      className="radio radio-sm radio-primary"
                    />
                    {mode === 'manual'
                      ? labels('recommendationManual')
                      : t('auto')}
                  </label>
                ))}
              </fieldset>
              {manual && (
                <ProductRecommendationsEditor
                  home
                  key={category}
                  homeLimit={showcase ? SHOWCASE_LIMIT : undefined}
                  homeAddLabel={showcase || bestSellers ? t('add') : undefined}
                  categories={categories}
                  products={
                    showcase
                      ? products.filter((p) => p.categoryId === category)
                      : products
                  }
                  selected={ids}
                  onChange={(next) => update({ ids: next ?? [] })}
                />
              )}
            </fieldset>
          );
        })}
        {duplicate && <FormError>{t('duplicate')}</FormError>}
        {showcase && drafts.length < 2 && (
          <p className="mt-3 text-sm">{t('limited')}</p>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-base-content/10 pt-4">
          <AdminActionButton
            pending={pending}
            pendingLabel={labels('saving')}
            type="button"
            className="btn btn-primary"
            disabled={invalid}
            onClick={() =>
              start(async () => {
                try {
                  const [first, second] = drafts.map((d) => ({
                    category: d.category,
                    ids: d.manual ? d.ids : [],
                  }));
                  const save = bestSellers
                    ? saveBestSellers
                    : categories
                      ? saveHomeCategories
                      : saveHomeProducts;
                  const outcome = showcase
                    ? await saveShowcase(first.ids, first.category, second)
                    : await save(first.ids);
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
