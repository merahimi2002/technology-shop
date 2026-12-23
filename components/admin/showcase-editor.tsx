'use client';

import { useId, useState, useRef, useTransition } from 'react';
import { toast } from 'sonner';
import { AdminActionButton } from './admin-action-button';
import { ModalCloseButton } from '@/components/modal-close-button';
import { useLocale, useTranslations, useFormatter } from 'next-intl';
import { GripVertical, RefreshCw, X, Layers } from 'lucide-react';
import {
  saveHomeCategoriesDraft,
  publishHomeCategories,
} from '@/app/[locale]/admin/home-categories/actions';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  deleteSlide,
  publishSlider,
  saveSliderDraft,
} from '@/app/[locale]/admin/slider-products/actions';
import {
  publishReadings,
  saveReadingsDraft,
} from '@/app/[locale]/admin/articles/actions';
import { PublicationFrame } from './publication-frame';
import { AdminFrame } from './admin-page-frame';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { FormError } from '@/components/ui/form-error';
import { ImagePreview } from '@/components/ui/image-preview';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import {
  saveShowcaseDraft,
  saveLatestProductsDraft,
  publishLatestProducts,
  saveBestSellersDraft,
  publishBestSellers,
  publishShowcase,
} from '@/app/[locale]/admin/home-products/actions';
import {
  sliderCounts,
  swapSlide,
  categoryCounts,
  showcaseSizes,
  HOME_SELECTION_LIMIT,
  ZIGZAG_COUNT,
  showcaseSize,
  orderedItems,
  reorderShowcase,
  type ShowcaseSize,
  type ShowcaseSlot as Slot,
} from '@/lib/home-products';
import { cn } from '@/lib/utils';
import entry from '@/components/store/product-entry.module.css';

type Item = {
  id: string;
  nameFa: string;
  nameEn: string;
  image: string | null;
};
type Product = Item & { categoryId: string };
const colors = [
  {
    radio: 'radio-secondary',
    labelClass: 'text-secondary hover:bg-secondary/5',
    mode: 'bg-secondary/20',
    focus: 'has-focus-visible:outline-secondary',
    badge: 'badge-secondary',
    icon: 'text-secondary',
    border: 'border-secondary',
  },
  {
    radio: 'radio-primary',
    labelClass: 'text-primary hover:bg-primary/5',
    mode: 'bg-primary/20',
    focus: 'has-focus-visible:outline-primary',
    badge: 'badge-primary',
    icon: 'text-primary',
    border: 'border-primary',
  },
  {
    radio: 'radio-accent',
    labelClass: 'text-accent hover:bg-accent/5',
    mode: 'bg-accent/20',
    focus: 'has-focus-visible:outline-accent',
    badge: 'badge-accent',
    icon: 'text-accent',
    border: 'border-accent',
  },
] as const;
const latestCounts = [3, 6, 9, 12] as const;
function SizeSwitch<T extends number>({
  choices,
  column,
  label,
  value,
  onChange,
  maximum = Infinity,
  zeroLabel,
}: {
  label: string;
  choices: readonly T[];
  value: number;
  onChange: (n: T) => void;
  maximum?: number;
  zeroLabel?: string;
  column?: number;
}) {
  const format = useFormatter();
  const name = useId();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
      <span id={name}>{label}</span>
      <div
        role="radiogroup"
        aria-labelledby={name}
        className="flex flex-wrap items-center gap-1"
      >
        {choices.map((n, i) => {
          const color = colors[column ?? i % colors.length];
          return (
            <label
              key={n}
              className={cn(
                'flex min-h-10 cursor-pointer items-center gap-1.5 rounded-field px-2 tabular-nums has-disabled:cursor-not-allowed has-disabled:opacity-50',
                color.labelClass,
              )}
            >
              <input
                type="radio"
                name={name}
                value={n}
                className={cn('radio radio-sm', color.radio)}
                disabled={n > maximum}
                checked={value === n && n <= maximum}
                onChange={() => onChange(n)}
              />
              {n === 0 ? zeroLabel : format.number(n)}
            </label>
          );
        })}
      </div>
    </div>
  );
}
type Draft = Slot & { manual: boolean };
const grid = 'grid min-w-0 gap-4 md:grid-cols-2';
const panel =
  'min-w-0 rounded-[1.4rem] border border-base-content/10 bg-base-100/85 p-3 shadow-sm sm:p-4';
const header =
  'relative flex min-h-24 items-center overflow-hidden rounded-2xl ps-4 pe-32 sm:pe-36';

export function ShowcaseSkeleton() {
  return <LoadingPanels limits={[2, 2]} />;
}
function LoadingPanels({
  limits,
  namespace = 'showcase',
  twoColumns = false,
}: {
  limits: number[];
  twoColumns?: boolean;
  namespace?: 'showcase' | 'homeProducts' | 'homeCategories';
}) {
  const t = useTranslations(namespace);
  return (
    <AdminFrame
      title={t('title')}
      label={t('title')}
      subtitle={t('subtitle')}
      action={
        <div
          aria-hidden
          className="skeleton h-10 w-36 rounded-field motion-reduce:animate-none"
        />
      }
    >
      <div
        role="status"
        className={cn(
          namespace !== 'showcase' ? 'min-w-0 lg:w-1/2' : grid,
          namespace === 'showcase' && limits.length === 1 && 'md:grid-cols-1',
          namespace === 'showcase' &&
            limits.length === 1 &&
            'mx-auto max-w-2xl',

          limits.length === 3 && '2xl:grid-cols-3',
          'p-4 sm:p-5 motion-reduce:[&_.skeleton]:animate-none',
        )}
      >
        <span className="sr-only">{t('loading')}</span>
        {namespace === 'showcase' && (
          <div className="skeleton col-span-full h-14 rounded-box" />
        )}
        {limits.map((limit, i) => (
          <div key={i} className={cn(panel, 'space-y-4')}>
            <div className={cn(header, 'skeleton')} />
            <div className="skeleton h-10" />
            <div className="skeleton h-10" />
            <div className="skeleton h-10" />
            <div className="skeleton h-5 w-1/2" />
            <div className={cn('grid gap-3', twoColumns && '2xl:grid-cols-2')}>
              {' '}
              {Array.from({ length: limit }, (_, j) => (
                <div key={j} className="skeleton h-24 rounded-2xl" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </AdminFrame>
  );
}

function ShowcasePanel({
  draft,
  bestLayout,
  carousel,
  automaticCount = HOME_SELECTION_LIMIT,
  onCountChange,
  automaticIds = [],
  active = true,
  onSelect,
  index,
  categories,
  products,
  update,
}: {
  draft: Draft;
  bestLayout?: 1 | 2;
  carousel?: 'homeProducts' | 'homeCategories';
  automaticCount?: number;
  onCountChange?: (count: number) => void;
  automaticIds?: string[];
  active?: boolean;
  onSelect?: () => void;
  index: number;
  categories: Item[];
  products: Item[];
  update: (change: Partial<Draft>) => void;
}) {
  const t = useTranslations('showcase');
  const locale = useLocale();
  const format = useFormatter();
  const name = (item: Item) => (locale === 'fa' ? item.nameFa : item.nameEn);
  const option = (item: Item) => ({
    value: item.id,
    label: name(item),
    keywords: locale === 'fa' ? item.nameEn : item.nameFa,
  });
  const best = useTranslations('bestSellers');
  const home = useTranslations(carousel ?? 'homeProducts');
  const categoryLabels = useTranslations('homeCategories');
  const isCategories = carousel === 'homeCategories';
  const latestMessages = useTranslations('latestProducts');
  const categoryPanel = !carousel && !bestLayout;
  const { manual, category, ids } = draft;
  const limit =
    carousel && !manual
      ? automaticCount || products.length
      : bestLayout === 2
        ? ZIGZAG_COUNT
        : !categoryPanel
          ? HOME_SELECTION_LIMIT
          : draft.limit;
  const current = categories.find((c) => c.id === category);
  const available = !categoryPanel
    ? products
    : products.filter((p) => 'categoryId' in p && p.categoryId === category);
  const shown = manual
    ? orderedItems(available, ids)
    : bestLayout
      ? orderedItems(available, automaticIds)
      : available.slice(0, limit);
  const remaining = available.filter((p) => !ids.includes(p.id));
  const title = carousel
    ? home('panelTitle')
    : bestLayout
      ? best(bestLayout === 1 ? 'classic' : 'zigzag')
      : t(index === 0 ? 'first' : index === 1 ? 'second' : 'third');
  const color = colors[index];
  const [drag, setDrag] = useState<{
    start: number;
    row: number;
    distance: number;
  } | null>(null);
  const [offset, setOffset] = useState(0);
  function move(row: number, to: number) {
    update({ ids: reorderShowcase(ids, row, to) });
  }
  function destination(row: number, delta: number, distance: number) {
    return Math.max(
      0,
      Math.min(ids.length - 1, row + Math.round(delta / distance)),
    );
  }
  function resetDrag() {
    setDrag(null);
    setOffset(0);
  }
  return (
    <fieldset
      className={cn(panel, 'space-y-4', bestLayout && active && color.border)}
    >
      <legend className="sr-only">{title}</legend>
      <div
        className={cn(
          header,
          'bg-linear-to-l rtl:bg-linear-to-r',
          index === 0
            ? 'from-secondary/25 to-secondary/10'
            : index === 1
              ? 'from-primary/20 to-primary/5'
              : 'from-accent/20 to-accent/5',
        )}
      >
        <h2 className="min-w-0 text-lg font-extrabold wrap-anywhere sm:text-xl">
          {bestLayout ? (
            <label className="flex cursor-pointer items-center gap-2 after:absolute after:inset-0">
              <input
                type="radio"
                name="bestSellerLayout"
                className={cn('radio shrink-0', color.radio)}
                checked={active}
                value={bestLayout}
                onChange={onSelect}
              />
              {title}
            </label>
          ) : (
            title
          )}
        </h2>
        <div className="absolute end-3 top-2 size-24 sm:size-28 rotate-6 rounded-full bg-base-100/40 p-1 ring-1 ring-base-100/70 rtl:-rotate-6">
          <ImagePreview
            round
            image={categoryPanel ? current?.image : shown[0]?.image}
            size={224}
            fallback={
              <Layers aria-hidden className="size-10 text-primary-content" />
            }
          />
        </div>
      </div>
      <fieldset
        disabled={!active}
        className="min-w-0 space-y-4 disabled:opacity-60"
      >
        {categoryPanel && (
          <SearchableSelect
            required
            label={t('category')}
            options={categories.map(option)}
            value={category}
            onChange={(next) => update({ category: next, ids: [] })}
          />
        )}

        <fieldset className="grid grid-cols-2 rounded-field border border-base-content/10 bg-base-200/50 p-1">
          <legend className="sr-only">{t('mode')}</legend>
          {[true, false].map((isManual) => (
            <label
              key={String(isManual)}
              className={cn(
                'flex min-h-9 cursor-pointer items-center justify-center rounded-field text-sm font-semibold has-focus-visible:outline-2 motion-safe:transition-colors',
                color.focus,
                manual === isManual
                  ? color.mode
                  : 'text-base-content/65 hover:bg-base-100',
              )}
            >
              <input
                type="radio"
                name={'showcase-' + index}
                className="sr-only"
                checked={manual === isManual}
                onChange={() => update({ manual: isManual })}
              />
              {t(isManual ? 'manual' : 'automatic')}
            </label>
          ))}
        </fieldset>
        {categoryPanel && (
          <SizeSwitch
            choices={showcaseSizes}
            column={index}
            label={t('productCount')}
            value={draft.limit}
            onChange={(next) =>
              update({ limit: next, ids: ids.slice(0, next) })
            }
          />
        )}
        {carousel && !manual && (
          <SizeSwitch
            choices={isCategories ? categoryCounts : latestCounts}
            zeroLabel={categoryLabels('all')}
            column={2}
            label={
              isCategories ? categoryLabels('categoryCount') : t('productCount')
            }
            value={automaticCount}
            onChange={(n) => onCountChange?.(n)}
          />
        )}
        {!categoryPanel && (
          <p className="text-sm leading-7 text-base-content/75">
            {carousel
              ? home('hint')
              : best(bestLayout === 2 ? 'zigzagHint' : 'hint')}
          </p>
        )}
        <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 text-sm">
          <strong aria-live="polite" className={color.icon}>
            {(isCategories ? categoryLabels : t)('count', {
              count: shown.length,
              limit,
            })}
          </strong>
          {!manual && (
            <span className="inline-flex items-center gap-1.5 text-xs text-base-content/70">
              <RefreshCw size={15} aria-hidden className={color.icon} />
              {carousel
                ? home('auto')
                : bestLayout
                  ? best('auto')
                  : t('newest')}
            </span>
          )}
        </div>
        {!categoryPanel && !manual && !shown.length && (
          <p className="text-sm text-base-content/70">
            {isCategories
              ? categoryLabels('empty')
              : carousel
                ? latestMessages('empty')
                : best('empty')}
          </p>
        )}
        <ol
          className={cn(
            '[--storefront-entry-duration:250ms]',
            (carousel || bestLayout === 2) && !manual
              ? 'grid grid-cols-1 gap-3 2xl:grid-cols-2'
              : 'space-y-3',
          )}
        >
          {shown.map((product, row) => {
            const active = drag?.row === row;
            const target = drag
              ? destination(drag.row, offset, drag.distance)
              : row;
            const shift =
              drag && row > drag.row && row <= target
                ? -drag.distance
                : drag && row < drag.row && row >= target
                  ? drag.distance
                  : 0;
            return (
              <li
                key={product.id}
                className={cn(
                  'relative flex min-h-24 items-center gap-2 rounded-2xl border border-base-content/10 bg-base-100 p-2 sm:p-3',
                  entry.enter,
                  active && ['z-10 shadow-lg', color.border],
                )}
                style={{
                  transform: active
                    ? 'translateY(' + offset + 'px)'
                    : shift
                      ? 'translateY(' + shift + 'px)'
                      : undefined,
                }}
              >
                <span
                  className={cn(
                    'badge badge-soft badge-sm shrink-0 border-0 font-bold',
                    color.badge,
                  )}
                >
                  {format.number(row + 1)}
                </span>
                <div className="size-12 shrink-0 sm:size-16 [&>span]:bg-transparent">
                  <ImagePreview
                    round={isCategories}
                    image={product.image}
                    size={128}
                  />
                </div>
                <span className="min-w-0 flex-1 text-start text-sm font-bold wrap-anywhere">
                  <bdi>{name(product)}</bdi>
                </span>

                {manual && (
                  <div className="flex shrink-0 items-center">
                    {ids.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm btn-square touch-none cursor-grab text-base-content/60 active:cursor-grabbing"
                        aria-label={t('swap', { name: name(product) })}
                        title={t('swap', { name: name(product) })}
                        onClick={(e) => {
                          if (e.detail === 0) move(row, (row + 1) % ids.length);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                            e.preventDefault();
                            move(
                              row,
                              Math.min(
                                ids.length - 1,
                                Math.max(
                                  0,
                                  row + (e.key === 'ArrowUp' ? -1 : 1),
                                ),
                              ),
                            );
                          }
                        }}
                        onPointerDown={(e) => {
                          if (!e.isPrimary || e.button !== 0) return;
                          const item = e.currentTarget.closest('li');
                          const sibling =
                            row === 0
                              ? item?.nextElementSibling
                              : item?.previousElementSibling;
                          if (!item || !sibling) return;
                          e.currentTarget.setPointerCapture(e.pointerId);
                          setDrag({
                            start: e.clientY,
                            row,
                            distance: Math.abs(
                              item.getBoundingClientRect().top -
                                sibling.getBoundingClientRect().top,
                            ),
                          });
                        }}
                        onPointerMove={(e) => {
                          const d = drag;
                          if (d?.row !== row) return;
                          const delta = e.clientY - d.start;
                          setOffset(
                            Math.max(
                              -row * d.distance,
                              Math.min(
                                delta,
                                (ids.length - 1 - row) * d.distance,
                              ),
                            ),
                          );
                        }}
                        onPointerUp={(e) => {
                          const d = drag;
                          if (!d || d.row !== row) return;
                          const delta = e.clientY - d.start;
                          move(
                            row,
                            Math.abs(delta) < 5
                              ? (row + 1) % ids.length
                              : destination(row, delta, d.distance),
                          );
                          resetDrag();
                        }}
                        onLostPointerCapture={resetDrag}
                        onPointerCancel={resetDrag}
                      >
                        <GripVertical size={18} aria-hidden />
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-square btn-sm btn-ghost hover:btn-error"
                      aria-label={t('remove', { name: name(product) })}
                      onClick={() =>
                        update({ ids: ids.filter((id) => id !== product.id) })
                      }
                    >
                      <X size={16} aria-hidden />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {manual && ids.length < limit && remaining.length > 0 && (
          <SearchableSelect
            label={carousel ? home('add') : bestLayout ? best('add') : t('add')}
            value=""
            options={remaining.map(option)}
            onChange={(id) => update({ ids: [...ids, id] })}
          />
        )}
        {manual && !ids.length && !bestLayout && (
          <FormError severity="warning">
            {isCategories ? categoryLabels('needOne') : t('choose')}
          </FormError>
        )}
      </fieldset>
    </fieldset>
  );
}

export function ShowcaseEditor({
  slots,
  initialCount,
  hasDraft,
  categories,
  products,
}: {
  slots: Slot[];
  initialCount: ShowcaseSize;
  hasDraft: boolean;
  categories: Item[];
  products: Product[];
}) {
  const t = useTranslations('showcase');

  const [drafts, setDrafts] = useState(() =>
    slots.map((slot) => ({ ...slot, manual: !!slot.ids.length })),
  );
  const [count, setCount] = useState<ShowcaseSize>(
    showcaseSize(Math.min(initialCount, slots.length)),
  );
  const visible = drafts.slice(0, count);
  const duplicate =
    new Set(visible.map((d) => d.category)).size !== visible.length;
  const invalid =
    !visible.length ||
    duplicate ||
    visible.some((d) => d.manual && !d.ids.length);
  const selection = visible.map(({ category, manual, ids, limit }) => ({
    category,
    limit,
    ids: manual ? ids : [],
  }));
  const serialized = JSON.stringify(selection);
  if (useSkeletonPreview())
    return <LoadingPanels limits={visible.map((d) => d.limit)} />;
  return (
    <PublicationFrame
      namespace="showcase"
      serialized={serialized}
      hasDraft={hasDraft}
      invalid={invalid}
      submit={(action) =>
        (action === 'save' ? saveShowcaseDraft : publishShowcase)(selection)
      }
    >
      <div className="min-w-0 p-4 sm:p-5">
        <div className="mb-4 rounded-box border border-base-content/10 bg-base-100/80 px-4 py-2">
          <SizeSwitch
            choices={showcaseSizes}
            label={t('showcaseCount')}
            value={count}
            maximum={slots.length}
            onChange={(n) => {
              if (n > count) {
                setDrafts((prev) => {
                  const used = new Set(
                    prev.slice(0, count).map((d) => d.category),
                  );
                  return prev.map((draft, i) => {
                    if (i < count || i >= n) return draft;
                    if (!used.has(draft.category)) {
                      used.add(draft.category);
                      return draft;
                    }
                    const next = categories.find((c) => !used.has(c.id));
                    if (!next) return draft;
                    used.add(next.id);
                    return {
                      ...draft,
                      category: next.id,
                      ids: [],
                      manual: false,
                    };
                  });
                });
              }
              setCount(n);
            }}
          />
          {slots.length < 3 && (
            <p className="text-xs text-base-content/70">{t('limited')}</p>
          )}
        </div>
        <div
          className={cn(
            grid,
            count === 1 && 'mx-auto max-w-2xl md:grid-cols-1',
            count === 3 && '2xl:grid-cols-3',
          )}
        >
          {visible.map((draft, index) => (
            <ShowcasePanel
              key={index}
              index={index}
              draft={draft}
              categories={categories}
              products={products}
              update={(change) =>
                setDrafts((prev) =>
                  prev.map((slot, i) =>
                    i === index ? { ...slot, ...change } : slot,
                  ),
                )
              }
            />
          ))}
        </div>
        {duplicate && <FormError>{t('duplicate')}</FormError>}
      </div>
    </PublicationFrame>
  );
}

export function BestSellersSkeleton({
  counts = [5, ZIGZAG_COUNT],
  manual = [false, false],
}: {
  counts?: number[];
  manual?: boolean[];
}) {
  const t = useTranslations('bestSellers');
  return (
    <AdminFrame
      title={t('title')}
      label={t('title')}
      subtitle={t('subtitle')}
      titleBadge={
        <span
          aria-hidden
          className="skeleton h-6 w-20 rounded-full motion-reduce:animate-none"
        />
      }
      action={
        <div
          aria-hidden
          className="flex max-w-full flex-wrap gap-2 motion-reduce:[&_.skeleton]:animate-none"
        >
          <div className="skeleton h-8 w-24 rounded-full sm:h-10 sm:w-32" />
          <div className="skeleton h-8 w-20 rounded-full sm:h-10 sm:w-24" />
          <div className="skeleton h-8 w-20 rounded-full sm:h-10 sm:w-24" />
        </div>
      }
    >
      <div
        role="status"
        className={cn(
          grid,
          'p-4 sm:p-5 motion-reduce:[&_.skeleton]:animate-none',
        )}
      >
        <span className="sr-only">{t('loading')}</span>
        {counts.map((count, i) => (
          <div
            key={i}
            aria-hidden
            className={cn(panel, 'space-y-4 self-start')}
          >
            <div className={cn(header, 'gap-2 bg-base-200')}>
              <div className="skeleton size-6 shrink-0 rounded-full bg-base-300" />
              <div className="skeleton h-5 w-36 bg-base-300" />
              <div className="skeleton absolute end-3 top-2 size-24 rounded-full bg-base-300 sm:size-28" />
            </div>
            <div className="grid grid-cols-2 gap-1 rounded-field bg-base-200/50 p-1">
              <div className="skeleton h-9" />
              <div className="skeleton h-9" />
            </div>
            <div className="space-y-3 py-2">
              <div className="skeleton h-3" />
              <div className="skeleton h-3 w-5/6" />
              {i === 0 && <div className="skeleton h-3 w-2/3" />}
            </div>
            <div className="flex h-6 items-center justify-between">
              <div className="skeleton h-4 w-24" />
              {!manual[i] && <div className="skeleton h-3 w-1/3" />}
            </div>
            <ol
              className={cn(
                'grid gap-3',
                i === 1 && !manual[i] && '2xl:grid-cols-2',
              )}
            >
              {Array.from({ length: count }, (_, j) => (
                <li
                  key={j}
                  className="flex min-h-24 min-w-0 items-center gap-2 rounded-2xl border border-base-content/10 p-2 sm:p-3"
                >
                  <div className="skeleton h-5 w-7 shrink-0 rounded-full" />
                  <div className="skeleton size-12 shrink-0 rounded-xl sm:size-16" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="skeleton h-3 w-5/6" />
                    <div className="skeleton h-3 w-1/2" />
                  </div>
                  {manual[i] && <div className="skeleton h-7 w-14" />}
                </li>
              ))}
            </ol>
            {manual[i] &&
              count < (i === 1 ? ZIGZAG_COUNT : HOME_SELECTION_LIMIT) && (
                <div className="skeleton h-10" />
              )}
          </div>
        ))}
      </div>
    </AdminFrame>
  );
}
export function BestSellersEditor({
  automatic,
  products,
  initial,
  initialLayout,
  hasDraft,
}: {
  products: Product[];
  initial: string[];
  initialLayout: 1 | 2;
  automatic: string[][];
  hasDraft: boolean;
}) {
  const t = useTranslations('bestSellers');
  const [layout, setLayout] = useState(initialLayout);
  const [drafts, setDrafts] = useState<Draft[]>(() =>
    [1, 2].map((n) => ({
      manual: n === initialLayout && initial.length > 0,
      ids: n === initialLayout ? initial : [],
      category: '',
      limit: 1,
    })),
  );
  const { manual, ids } = drafts[layout - 1];
  const selection = { layout, ids: manual ? ids : [] };
  const invalid =
    layout === 2
      ? manual
        ? ids.length !== ZIGZAG_COUNT
        : products.length < ZIGZAG_COUNT
      : manual && !ids.length;
  if (useSkeletonPreview())
    return (
      <BestSellersSkeleton
        manual={drafts.map((d) => d.manual)}
        counts={drafts.map((draft, i) =>
          draft.manual ? draft.ids.length : automatic[i].length,
        )}
      />
    );
  return (
    <PublicationFrame
      namespace="bestSellers"
      serialized={JSON.stringify(selection)}
      hasDraft={hasDraft}
      invalid={invalid}
      submit={(action) =>
        (action === 'save' ? saveBestSellersDraft : publishBestSellers)(
          selection,
        )
      }
    >
      <fieldset className={cn(grid, 'p-4 sm:p-5')}>
        <legend className="sr-only">{t('layout')}</legend>
        {([1, 2] as const).map((n) => (
          <div key={n} className="min-w-0 space-y-3">
            <ShowcasePanel
              bestLayout={n}
              automaticIds={automatic[n - 1]}
              active={layout === n}
              onSelect={() => setLayout(n)}
              index={n - 1}
              categories={[]}
              products={products}
              draft={drafts[n - 1]}
              update={(change) => {
                if (n !== layout) return;
                setDrafts((prev) =>
                  prev.map((draft, index) =>
                    index === n - 1 ? { ...draft, ...change } : draft,
                  ),
                );
              }}
            />
            {invalid && layout === n && (
              <FormError severity="warning">
                {t(n === 2 ? 'needTen' : 'needOne')}
              </FormError>
            )}
          </div>
        ))}
      </fieldset>
    </PublicationFrame>
  );
}

export function LatestProductsSkeleton() {
  return (
    <LoadingPanels
      twoColumns
      namespace="homeProducts"
      limits={[HOME_SELECTION_LIMIT]}
    />
  );
}
export function HomeCategoriesSkeleton() {
  return (
    <LoadingPanels
      twoColumns
      namespace="homeCategories"
      limits={[HOME_SELECTION_LIMIT]}
    />
  );
}
export function CarouselEditor({
  namespace = 'homeProducts',
  products,
  initialCount = HOME_SELECTION_LIMIT,
  initial,
  hasDraft,
}: {
  namespace?: 'homeProducts' | 'homeCategories';
  products: Item[];
  initialCount?: number;
  initial: string[];
  hasDraft: boolean;
}) {
  const [draft, setDraft] = useState<Draft>({
    manual: initial.length > 0,
    ids: initial,
    category: '',
    limit: 1,
  });
  const [count, setCount] = useState(initialCount);
  const selection = { ids: draft.manual ? draft.ids : [], count };
  if (useSkeletonPreview())
    return (
      <LoadingPanels
        namespace={namespace}
        twoColumns={!draft.manual}
        limits={[
          draft.manual
            ? selection.ids.length
            : Math.min(products.length, count || products.length),
        ]}
      />
    );
  return (
    <PublicationFrame
      namespace={namespace}
      serialized={JSON.stringify(selection)}
      hasDraft={hasDraft}
      invalid={draft.manual && !selection.ids.length}
      submit={(action) =>
        namespace === 'homeCategories'
          ? (action === 'save'
              ? saveHomeCategoriesDraft
              : publishHomeCategories)(selection)
          : (action === 'save'
              ? saveLatestProductsDraft
              : publishLatestProducts)(selection)
      }
    >
      <div className="min-w-0 p-4 sm:p-5 lg:w-1/2">
        <ShowcasePanel
          carousel={namespace}
          automaticCount={count}
          onCountChange={setCount}
          index={1}
          categories={[]}
          products={products}
          draft={draft}
          update={(change) => setDraft((prev) => ({ ...prev, ...change }))}
        />
      </div>
    </PublicationFrame>
  );
}

type SlideCard = {
  id: string;
  position: number;
  title: string;
  summary: string;
  image: string;
};
function sliderGrid(count: number) {
  return cn(
    'grid min-w-0 gap-4',
    count === 1 ? 'mx-auto max-w-2xl' : 'md:grid-cols-2',
    count >= 3 && 'xl:grid-cols-3',
  );
}
export function ReadingsSkeleton() {
  return <SliderSkeleton readings />;
}
export function SliderSkeleton({
  count = 3,
  readings = false,
}: {
  count?: number;
  readings?: boolean;
}) {
  const t = useTranslations(readings ? 'readings' : 'sliderProducts');
  return (
    <AdminFrame
      title={t('title')}
      subtitle={t('subtitle')}
      label={t('title')}
      titleBadge={
        <span className="skeleton h-6 w-20 rounded-full motion-reduce:animate-none" />
      }
      action={
        <div className="skeleton h-10 w-64 max-w-full rounded-full motion-reduce:animate-none" />
      }
    >
      <div
        role="status"
        className="p-4 sm:p-5 motion-reduce:[&_.skeleton]:animate-none"
      >
        <span className="sr-only">{t('loading')}</span>
        <div className="skeleton mb-4 h-14 rounded-box" />
        <div className={sliderGrid(count)}>
          {Array.from({ length: count }, (_, i) => (
            <div key={i} className={cn(panel, 'space-y-4')}>
              <div className={cn(header, 'skeleton')} />
              <div className="skeleton h-10" />
              <div className="skeleton aspect-3/2 rounded-box" />
              <div className="skeleton h-5 w-3/4" />
              <div className="skeleton h-4" />
            </div>
          ))}
        </div>
      </div>
    </AdminFrame>
  );
}
function SlideDeleteButton({
  onRemove,
  readings = false,
  id,
  name,
  slots,
}: {
  readings?: boolean;
  onRemove?: () => void;
  id: string;
  name: string;
  slots: string;
}) {
  const t = useTranslations(readings ? 'readings' : 'sliderProducts');
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [pending, start] = useTransition();
  return (
    <>
      <button
        type="button"
        className="btn btn-soft btn-error rounded-full"
        aria-label={t('deleteNamed', { name })}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Trash2 size={16} aria-hidden />
        {t('delete')}
      </button>
      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby={title}
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
      >
        <div className="modal-box">
          <div className="flex items-start justify-between gap-3">
            <h2 id={title} className="text-lg font-bold wrap-anywhere">
              {t('deleteNamed', { name })}
            </h2>
            <ModalCloseButton disabled={pending} label={t('cancel')} />
          </div>
          <p className="mt-4 text-sm leading-7">{t('confirm')}</p>
          <div className="modal-action">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={pending}
              onClick={() => dialog.current?.close()}
            >
              {t('cancel')}
            </button>
            <AdminActionButton
              type="button"
              className="btn btn-error"
              pending={pending}
              pendingLabel={t('deleting')}
              icon={Trash2}
              onClick={() =>
                start(async () => {
                  if (onRemove) {
                    onRemove();
                    dialog.current?.close();
                    return;
                  }
                  const result = await deleteSlide(id, slots).catch(
                    () => 'error' as const,
                  );
                  dialog.current?.close();
                  if (result === 'deleted') toast.success(t('deleted'));
                  else toast.error(t('error'));
                })
              }
            >
              {t('remove')}
            </AdminActionButton>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function SliderEditor({
  readings = false,
  cards,
  initial,
  hasDraft,
}: {
  readings?: boolean;
  cards: SlideCard[];
  initial: string[];
  hasDraft: boolean;
}) {
  const t = useTranslations(readings ? 'readings' : 'sliderProducts');
  const locale = useLocale();
  const format = useFormatter();
  const base =
    '/' + locale + (readings ? '/admin/articles/' : '/admin/slider-products/');
  const [count, setCount] = useState(Math.max(1, initial.length));
  const [order, setOrder] = useState(() => [
    ...initial,
    ...cards.map((c) => c.id).filter((id) => !initial.includes(id)),
  ]);
  const ids = Array.from({ length: count }, (_, i) => order[i] ?? '');
  const selection = { ids, count };
  const serialized = JSON.stringify(selection);
  const options = cards.map((card) => ({
    value: card.id,
    label:
      format.number(card.position) +
      ' · ' +
      (card.title || t('slide', { index: card.position })),
    keywords: card.summary,
  }));
  if (useSkeletonPreview())
    return <SliderSkeleton readings={readings} count={count} />;
  const newSlideUrl =
    base +
    'new?slots=' +
    encodeURIComponent(JSON.stringify({ ids, index: ids.indexOf('') }));
  return (
    <PublicationFrame
      namespace={readings ? 'readings' : 'sliderProducts'}
      beforePreview={(pending) => (
        <Link
          href={newSlideUrl}
          aria-disabled={pending}
          onClick={(event) => {
            if (pending) event.preventDefault();
          }}
          className="btn btn-soft btn-accent rounded-full"
        >
          <Plus size={17} aria-hidden />
          {t('newSlide')}
        </Link>
      )}
      serialized={serialized}
      invalid={ids.includes('')}
      hasDraft={hasDraft}
      submit={(action) =>
        readings
          ? (action === 'save' ? saveReadingsDraft : publishReadings)(selection)
          : (action === 'save' ? saveSliderDraft : publishSlider)(selection)
      }
    >
      <div className="min-w-0 p-4 sm:p-5">
        <div className="mb-4 rounded-box border border-base-content/10 bg-base-100/80 px-4 py-2">
          <SizeSwitch
            choices={sliderCounts}
            label={t('slideCount')}
            value={count}
            onChange={setCount}
          />
        </div>
        <div className={sliderGrid(count)}>
          {ids.map((id, index) => {
            const card = cards.find((item) => item.id === id);
            const color = index % 3;
            const slots = JSON.stringify({ ids, index });
            const suffix = '?slots=' + encodeURIComponent(slots);
            const edit = base + id + suffix;
            return (
              <section
                key={index}
                className={cn(panel, 'flex flex-col gap-4', entry.enter)}
              >
                <div
                  className={cn(
                    header,
                    'bg-linear-to-l rtl:bg-linear-to-r',
                    color === 0
                      ? 'from-secondary/25 to-secondary/10'
                      : color === 1
                        ? 'from-primary/20 to-primary/5'
                        : 'from-accent/20 to-accent/5',
                  )}
                >
                  <h2 className="text-lg font-extrabold sm:text-xl">
                    {t('slide', { index: index + 1 })}
                  </h2>
                  <div className="absolute end-3 top-2 size-24 rotate-6 rounded-full bg-base-100/40 p-1 ring-1 ring-base-100/70 sm:size-28 rtl:-rotate-6">
                    <ImagePreview
                      image={card?.image}
                      round
                      size={224}
                      fallback={
                        <Layers
                          aria-hidden
                          className={cn('size-10', colors[color].icon)}
                        />
                      }
                    />
                  </div>
                </div>
                {cards.length > 0 && (
                  <SearchableSelect
                    required
                    label={t('pick')}
                    value={id}
                    options={options}
                    onChange={(next) =>
                      setOrder((prev) => swapSlide(prev, index, next))
                    }
                  />
                )}
                {card ? (
                  <div className="group flex flex-1 flex-col gap-3">
                    <figure className="relative aspect-3/2 overflow-hidden rounded-box bg-base-200/50">
                      <Image
                        fill
                        unoptimized
                        src={card.image}
                        alt=""
                        className={cn(
                          readings ? 'object-cover' : 'object-contain p-4',
                          'motion-safe:transition-transform motion-safe:group-hover:scale-105',
                        )}
                      />
                    </figure>
                    <h3 className="text-base font-bold wrap-anywhere group-hover:text-primary">
                      {card.title ||
                        t('position') + ' ' + format.number(card.position)}
                    </h3>
                    {card.summary && (
                      <p className="line-clamp-2 text-sm leading-6 wrap-anywhere text-base-content/70">
                        {card.summary}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap gap-2">
                      <Link
                        href={edit}
                        aria-label={t('editNamed', {
                          name: card.title || t('slide', { index: index + 1 }),
                        })}
                        className={cn(
                          'btn btn-soft flex-1 rounded-full',
                          ['btn-secondary', 'btn-primary', 'btn-accent'][color],
                        )}
                      >
                        <Pencil size={16} aria-hidden />
                        {t('edit')}
                      </Link>
                      <SlideDeleteButton
                        readings={readings}
                        onRemove={
                          readings
                            ? () =>
                                setOrder((prev) => {
                                  const next = [...prev];
                                  next[index] = '';
                                  next.push(id);
                                  return next;
                                })
                            : undefined
                        }
                        id={id}
                        slots={slots}
                        name={card.title || t('slide', { index: index + 1 })}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="grid aspect-3/2 place-items-center rounded-box border border-dashed border-base-content/20 p-4 text-center text-sm text-base-content/65">
                    {t('emptySlot')}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </PublicationFrame>
  );
}
