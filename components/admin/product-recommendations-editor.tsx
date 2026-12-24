'use client';
import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Sparkles, RefreshCw } from 'lucide-react';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ImagePreview } from '@/components/ui/image-preview';
import { productImageUrl } from '@/lib/admin/product-image-config';
import { MAX_PRODUCT_RECOMMENDATIONS as limit } from '@/lib/admin/product-input';
import { cn } from '@/lib/utils';
import { SelectionMode, SelectionRows, header, panel } from './selection-panel';

export type RecommendationOption = {
  id: string;
  nameFa: string;
  nameEn: string;
  images?: { path: string }[];
};
export function ProductRecommendationsEditor({
  products,
  automaticIds,
  selected,
  onChange,
}: {
  products: RecommendationOption[];
  automaticIds: string[];
  selected: string[] | null;
  onChange: (ids: string[] | null) => void;
}) {
  const t = useTranslations('adminProducts');
  const showcase = useTranslations('showcase');
  const locale = useLocale();
  const [manualDraft, setManualDraft] = useState<string[]>([]);
  const manual = selected !== null;
  const ids = selected ?? automaticIds;
  const shown = ids.map((id) => {
    const product = products.find((p) => p.id === id);
    const missing = t('recommendationUnavailable');
    return {
      id,
      nameFa: product?.nameFa ?? missing,
      nameEn: product?.nameEn ?? missing,
      image: productImageUrl(product?.images?.[0]?.path),
    };
  });
  const remaining =
    manual && ids.length < limit
      ? products.filter((p) => !ids.includes(p.id))
      : [];
  return (
    <div className={cn(panel, 'space-y-4')}>
      <div
        className={cn(
          header,
          'bg-linear-to-l from-accent/20 to-accent/5 rtl:bg-linear-to-r',
        )}
      >
        <h3 className="min-w-0 text-lg font-extrabold wrap-anywhere sm:text-xl">
          {t('recommendations')}
        </h3>
        <div
          data-catalog-preview
          className="absolute end-3 top-2 size-24 sm:size-28"
        >
          <div className="size-full rotate-6 rounded-full bg-base-100/40 p-1 ring-1 ring-base-100/70 rtl:-rotate-6">
            <ImagePreview
              round
              size={224}
              image={shown[0]?.image}
              fallback={
                <Sparkles
                  aria-hidden
                  className="size-10 text-primary-content"
                />
              }
            />
          </div>
        </div>
      </div>
      <SelectionMode
        index={2}
        manual={manual}
        onChange={(next) => {
          if (next) onChange(manualDraft);
          else {
            setManualDraft(ids);
            onChange(null);
          }
        }}
      />
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 text-sm">
        <strong className="text-accent" aria-live="polite">
          {showcase('count', { count: ids.length, limit })}
        </strong>
        {!manual && (
          <span className="inline-flex items-center gap-1.5 text-xs text-base-content/70">
            <RefreshCw className="text-accent" size={15} aria-hidden />
            {t('recommendationAutomatic')}
          </span>
        )}
      </div>
      <SelectionRows
        index={2}
        manual={manual}
        shown={shown}
        ids={ids}
        twoColumns
        onChange={onChange}
      />
      {manual && remaining.length > 0 && (
        <SearchableSelect
          label={t('addRecommendation')}
          value=""
          options={remaining.map((p) => ({
            value: p.id,
            label: locale === 'fa' ? p.nameFa : p.nameEn,
            keywords: locale === 'fa' ? p.nameEn : p.nameFa,
          }))}
          onChange={(id) => {
            if (id && !ids.includes(id)) onChange([...ids, id]);
          }}
        />
      )}
      {((!ids.length && !remaining.length) ||
        (manual && ids.length === limit)) && (
        <p role="status" className="text-sm text-base-content/70">
          {t(ids.length ? 'recommendationFull' : 'noRecommendations')}
        </p>
      )}
    </div>
  );
}
