'use client';

import { toast } from 'sonner';
import { useState, useRef, useEffect } from 'react';
import { ImagePreview } from '@/components/ui/image-preview';
import { productImageUrl } from '@/lib/admin/product-image-config';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { HOME_SELECTION_LIMIT } from '@/lib/home-products';
import { MAX_PRODUCT_RECOMMENDATIONS } from '@/lib/admin/product-input';

export type RecommendationOption = {
  id: string;
  nameFa: string;
  nameEn: string;
  images?: { path: string }[];
  image?: string | null;
};

export function ProductRecommendationsEditor({
  categories = false,
  home = false,
  homeLimit = HOME_SELECTION_LIMIT,
  homeAddLabel,
  products,
  selected,
  onChange,
}: {
  categories?: boolean;
  home?: boolean;
  homeLimit?: number;
  homeAddLabel?: string;
  products: RecommendationOption[];
  selected: string[] | null;
  onChange: (selected: string[] | null) => void;
}) {
  const t = useTranslations('adminProducts');
  const c = useTranslations('homeCategories');
  const h = useTranslations('homeProducts');
  const limit = home ? homeLimit : MAX_PRODUCT_RECOMMENDATIONS;
  const addLabel = categories
    ? c('add')
    : home
      ? (homeAddLabel ?? h('add'))
      : t('addRecommendation');
  const locale = useLocale();
  const name = (product: RecommendationOption) =>
    locale === 'fa' ? product.nameFa : product.nameEn;

  const format = useFormatter();
  const [positions, setPositions] = useState<Record<string, string>>({});
  function toggle(id: string) {
    if (!selected) return;
    if (selected.includes(id)) {
      onChange(selected.filter((item) => item !== id));
      return;
    }
    if (selected.length >= limit) return;
    const raw = positions[id]?.trim();
    const position = raw ? Number(raw) : selected.length + 1;
    if (
      !Number.isInteger(position) ||
      position < 1 ||
      position > selected.length + 1
    ) {
      toast.error(h('invalidPosition', { max: selected.length + 1 }));
      return;
    }
    const next = [...selected];
    next.splice(position - 1, 0, id);
    onChange(next);
    if (raw) setPositions((prev) => ({ ...prev, [id]: '' }));
  }
  const [query, setQuery] = useState('');
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const options = products.filter((p) =>
    [p.nameFa, p.nameEn].some((n) =>
      n.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  const manual = selected !== null;
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    function update() {
      if (!el) return;
      const offset = Math.abs(el.scrollLeft);
      setEdges({
        start: offset < 1,
        end: offset + el.clientWidth >= el.scrollWidth - 1,
      });
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll', update);
    update();
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [manual, options.length, locale]);
  function scroll(direction: number) {
    const el = track.current;
    if (!el) return;
    el.scrollBy({
      left: el.clientWidth * 0.85 * direction * (locale === 'fa' ? -1 : 1),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }

  function move(index: number, target: number) {
    if (!selected || target < 0 || target >= selected.length) return;
    const ordered = [...selected];
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    onChange(ordered);
  }

  return (
    <>
      {!home && (
        <label className="fieldset w-96 max-w-full">
          <span className="fieldset-legend">{t('recommendationMode')}</span>
          <select
            className="select w-full"
            value={selected === null ? 'automatic' : 'manual'}
            onChange={(event) => {
              setQuery('');
              onChange(event.target.value === 'manual' ? [] : null);
            }}
          >
            <option value="automatic">{t('recommendationAutomatic')}</option>
            <option value="manual">{t('recommendationManual')}</option>
          </select>
        </label>
      )}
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
                  className="flex flex-wrap items-center justify-between gap-2 rounded-box border border-secondary/15 bg-secondary/5 p-2 ps-3"
                >
                  <span className="badge badge-sm badge-secondary badge-soft">
                    {format.number(index + 1)}
                  </span>
                  <span className="size-10">
                    <ImagePreview
                      size={40}
                      image={
                        categories
                          ? product?.image
                          : productImageUrl(product?.images?.[0]?.path)
                      }
                    />
                  </span>
                  <bdi className="min-w-24 flex-1 text-sm wrap-anywhere">
                    {label}
                  </bdi>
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
                      aria-label={
                        categories
                          ? c('remove', { name: label })
                          : t('removeRecommendation', { name: label })
                      }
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

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold">{addLabel}</h4>
            <span
              aria-live="polite"
              dir="ltr"
              className="badge badge-secondary badge-soft badge-sm"
            >
              {t('selectionCount', {
                count: selected.length,
                limit,
              })}
            </span>
            <label className="input input-sm ms-auto w-full sm:w-56">
              <Search size={16} aria-hidden />
              <input
                type="search"
                aria-label={
                  categories
                    ? c('searchRecommendations')
                    : t('searchRecommendations')
                }
                placeholder={
                  categories
                    ? c('searchRecommendations')
                    : t('searchRecommendations')
                }
                value={query}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.preventDefault();
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  track.current?.scrollTo({ left: 0, behavior: 'instant' });
                }}
              />
            </label>
            <button
              type="button"
              className="btn btn-circle btn-sm btn-soft btn-secondary"
              aria-label={
                categories
                  ? c('previousRecommendation')
                  : t('previousRecommendation')
              }
              disabled={edges.start}
              onClick={() => scroll(-1)}
            >
              <ChevronLeft className="rtl:rotate-180" size={16} />
            </button>
            <button
              type="button"
              className="btn btn-circle btn-sm btn-soft btn-secondary"
              aria-label={
                categories ? c('nextRecommendation') : t('nextRecommendation')
              }
              disabled={edges.end}
              onClick={() => scroll(1)}
            >
              <ChevronRight className="rtl:rotate-180" size={16} />
            </button>
          </div>
          {home && (
            <p className="mt-2 text-xs leading-6 text-base-content/70">
              {categories ? c('positionHint') : h('positionHint')}
            </p>
          )}
          <div
            ref={track}
            role="group"
            aria-label={addLabel}
            className="carousel flex w-full min-w-0 gap-3 px-1 py-4 motion-reduce:scroll-auto"
          >
            {options.map((product) => {
              const picked = selected.includes(product.id);
              const Icon = picked ? Check : Plus;
              return (
                <div
                  key={product.id}
                  className="carousel-item relative w-36 sm:w-44"
                >
                  {home &&
                    (picked ? (
                      <span className="badge badge-sm badge-secondary pointer-events-none absolute start-3 top-3 z-10 h-7">
                        {format.number(selected.indexOf(product.id) + 1)}
                      </span>
                    ) : (
                      <input
                        className="input input-xs absolute start-3 top-3 z-10 h-7 w-16 rounded-full bg-base-100 px-1 text-center shadow-sm"
                        inputMode="numeric"
                        autoComplete="off"
                        disabled={selected.length >= limit}
                        aria-label={h('positionFor', { name: name(product) })}
                        placeholder={h('position')}
                        value={positions[product.id] ?? ''}
                        onChange={(e) => {
                          const value = e.target.value
                            .replace(/[۰-۹]/g, (d) =>
                              String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)),
                            )
                            .replace(/[٠-٩]/g, (d) =>
                              String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)),
                            );
                          setPositions((prev) => ({
                            ...prev,
                            [product.id]: value,
                          }));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            toggle(product.id);
                          }
                        }}
                      />
                    ))}
                  <button
                    type="button"
                    aria-label={
                      categories
                        ? c(picked ? 'remove' : 'choose', {
                            name: name(product),
                          })
                        : t(
                            picked
                              ? 'removeRecommendation'
                              : 'addNamedRecommendation',
                            { name: name(product) },
                          )
                    }
                    aria-pressed={picked}
                    disabled={!picked && selected.length >= limit}
                    onClick={() => toggle(product.id)}
                    className="group relative flex w-full cursor-pointer flex-col gap-3 rounded-box border border-base-content/10 bg-base-100 p-2 text-start shadow-sm enabled:hover:border-secondary focus-visible:outline-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:border-secondary aria-pressed:bg-secondary/5"
                  >
                    <span className="block h-28 w-full sm:h-32">
                      <ImagePreview
                        size={160}
                        loading="lazy"
                        image={
                          categories
                            ? product.image
                            : productImageUrl(product.images?.[0]?.path)
                        }
                      />
                    </span>
                    <span className="absolute end-3 top-3 grid size-7 place-items-center rounded-full bg-base-100 text-secondary shadow-sm group-aria-pressed:bg-secondary group-aria-pressed:text-secondary-content">
                      <Icon size={16} aria-hidden />
                    </span>
                    <bdi className="line-clamp-2 min-h-10 px-1 text-sm font-semibold wrap-anywhere">
                      {name(product)}
                    </bdi>
                  </button>
                </div>
              );
            })}
            {!options.length && (
              <p className="py-4 text-sm text-base-content/65">
                {categories ? c('noRecommendations') : t('noRecommendations')}
              </p>
            )}
          </div>
        </>
      )}
    </>
  );
}
