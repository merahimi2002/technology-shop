'use client';

import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { MAX_PRODUCT_RECOMMENDATIONS } from '@/lib/admin/product-input';

export type RecommendationOption = {
  id: string;
  nameFa: string;
  nameEn: string;
};

export function ProductRecommendationsEditor({
  products,
  selected,
  onChange,
}: {
  products: RecommendationOption[];
  selected: string[] | null;
  onChange: (selected: string[] | null) => void;
}) {
  const t = useTranslations('adminProducts');
  const locale = useLocale();
  const name = (product: RecommendationOption) =>
    locale === 'fa' ? product.nameFa : product.nameEn;
  const options = products.filter(({ id }) => !selected?.includes(id));

  function move(index: number, target: number) {
    if (!selected || target < 0 || target >= selected.length) return;
    const ordered = [...selected];
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    onChange(ordered);
  }

  return (
    <>
      <label className="fieldset w-64 max-w-full">
        <span className="fieldset-legend">{t('recommendationMode')}</span>
        <select
          className="select w-full"
          value={selected === null ? 'automatic' : 'manual'}
          onChange={(event) =>
            onChange(event.target.value === 'manual' ? [] : null)
          }
        >
          <option value="automatic">{t('recommendationAutomatic')}</option>
          <option value="manual">{t('recommendationManual')}</option>
        </select>
      </label>
      {selected && (
        <>
          <ol className="my-2 space-y-2">
            {selected.map((id, index) => {
              const product = products.find((option) => option.id === id);
              const label = product
                ? name(product)
                : t('recommendationUnavailable');
              return (
                <li
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-box border border-base-300 p-2 ps-3"
                >
                  <bdi className="min-w-0 text-sm wrap-anywhere">{label}</bdi>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className="btn btn-square btn-ghost btn-sm"
                      aria-label={t('moveRecommendationUp', { name: label })}
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                    >
                      <ChevronUp size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-square btn-ghost btn-sm"
                      aria-label={t('moveRecommendationDown', { name: label })}
                      disabled={index === selected.length - 1}
                      onClick={() => move(index, index + 1)}
                    >
                      <ChevronDown size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-square btn-soft btn-error btn-sm"
                      aria-label={t('removeRecommendation', { name: label })}
                      onClick={() =>
                        onChange(selected.filter((item) => item !== id))
                      }
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
          <label className="fieldset w-80 max-w-full">
            <span className="fieldset-legend">{t('addRecommendation')}</span>
            <select
              className="select w-full"
              disabled={
                selected.length >= MAX_PRODUCT_RECOMMENDATIONS ||
                !options.length
              }
              value=""
              onChange={(event) => onChange([...selected, event.target.value])}
            >
              <option value="" disabled>
                {t('pickRecommendation')}
              </option>
              {options.map((product) => (
                <option key={product.id} value={product.id}>
                  {name(product)}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
    </>
  );
}
