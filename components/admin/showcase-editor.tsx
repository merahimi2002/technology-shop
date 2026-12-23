'use client';

import { useId, useState, useTransition } from 'react';
import { useLocale, useTranslations, useFormatter } from 'next-intl';
import { Eye, GripVertical, RefreshCw, X, Layers } from 'lucide-react';
import { BsRocketTakeoff } from 'react-icons/bs';
import { toast } from 'sonner';
import { AdminFrame } from './admin-page-frame';
import { AdminActionButton } from './admin-action-button';
import { GradientButton } from '@/components/gradient-button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { FormError } from '@/components/ui/form-error';
import { ImagePreview } from '@/components/ui/image-preview';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import {
  saveShowcaseDraft,
  publishShowcase,
} from '@/app/[locale]/admin/home-products/actions';
import {
  showcaseSizes,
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
function SizeSwitch({
  column,
  label,
  value,
  onChange,
  maximum = 3,
}: {
  label: string;
  value: ShowcaseSize;
  onChange: (n: ShowcaseSize) => void;
  maximum?: number;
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
        className="flex items-center gap-1"
      >
        {showcaseSizes.map((n) => {
          const color = colors[column ?? n - 1];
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
              {format.number(n)}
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
function LoadingPanels({ limits }: { limits: number[] }) {
  const t = useTranslations('showcase');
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
          grid,
          limits.length === 1 && 'mx-auto max-w-2xl md:grid-cols-1',
          limits.length === 3 && '2xl:grid-cols-3',
          'p-4 sm:p-5 motion-reduce:[&_.skeleton]:animate-none',
        )}
      >
        <span className="sr-only">{t('loading')}</span>
        <div className="skeleton col-span-full h-14 rounded-box" />
        {limits.map((limit, i) => (
          <div key={i} className={cn(panel, 'space-y-4')}>
            <div className={cn(header, 'skeleton')} />
            <div className="skeleton h-10" />
            <div className="skeleton h-10" />
            <div className="skeleton h-10" />
            <div className="skeleton h-5 w-1/2" />
            {Array.from({ length: limit }, (_, j) => (
              <div key={j} className="skeleton h-24 rounded-2xl" />
            ))}
          </div>
        ))}
      </div>
    </AdminFrame>
  );
}

function ShowcasePanel({
  draft,
  index,
  categories,
  products,
  update,
}: {
  draft: Draft;
  index: number;
  categories: Item[];
  products: Product[];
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
  const { manual, category, ids, limit } = draft;
  const current = categories.find((c) => c.id === category);
  const available = products.filter((p) => p.categoryId === category);
  const shown = manual
    ? orderedItems(available, ids)
    : available.slice(0, limit);
  const remaining = available.filter((p) => !ids.includes(p.id));
  const title = t(index === 0 ? 'first' : index === 1 ? 'second' : 'third');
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
    <fieldset className={cn(panel, 'space-y-4')}>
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
          {title}
        </h2>
        <div className="absolute end-3 top-2 size-24 sm:size-28 rotate-6 rounded-full bg-base-100/40 p-1 ring-1 ring-base-100/70 rtl:-rotate-6">
          <ImagePreview
            round
            image={current?.image}
            size={224}
            fallback={
              <Layers aria-hidden className="size-10 text-primary-content" />
            }
          />
        </div>
      </div>
      <SearchableSelect
        required
        label={t('category')}
        options={categories.map(option)}
        value={category}
        onChange={(next) => update({ category: next, ids: [] })}
      />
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
      <SizeSwitch
        column={index}
        label={t('productCount')}
        value={limit}
        onChange={(next) => update({ limit: next, ids: ids.slice(0, next) })}
      />
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 text-sm">
        <strong aria-live="polite" className={color.icon}>
          {t('count', { count: shown.length, limit })}
        </strong>
        {!manual && (
          <span className="inline-flex items-center gap-1.5 text-xs text-base-content/70">
            <RefreshCw size={15} aria-hidden className={color.icon} />
            {t('newest')}
          </span>
        )}
      </div>
      <ol className="space-y-3 [--storefront-entry-duration:250ms]">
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
                <ImagePreview image={product.image} size={128} />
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
                              Math.max(0, row + (e.key === 'ArrowUp' ? -1 : 1)),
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
          label={t('add')}
          value=""
          options={remaining.map(option)}
          onChange={(id) => update({ ids: [...ids, id] })}
        />
      )}
      {manual && !ids.length && (
        <FormError severity="warning">{t('choose')}</FormError>
      )}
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
  const labels = useTranslations('adminProducts');
  const [drafts, setDrafts] = useState(() =>
    slots.map((slot) => ({ ...slot, manual: !!slot.ids.length })),
  );
  const locale = useLocale();
  const [pending, start] = useTransition();
  const [operation, setOperation] = useState<'save' | 'publish'>('save');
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
  const [last, setLast] = useState({ serialized, draft: hasDraft });
  const status =
    invalid || last.serialized !== serialized
      ? 'unsaved'
      : last.draft
        ? 'draft'
        : 'live';
  if (useSkeletonPreview())
    return <LoadingPanels limits={visible.map((d) => d.limit)} />;
  function save(action: 'save' | 'publish') {
    if (invalid || pending) return;
    setOperation(action);
    start(async () => {
      try {
        const result = await (
          action === 'save' ? saveShowcaseDraft : publishShowcase
        )(selection);
        if (result === 'saved') {
          setLast({ serialized, draft: action === 'save' });
          toast.success(t(action === 'save' ? 'saved' : 'published'));
        } else toast.error(t(result));
      } catch {
        toast.error(t('error'));
      }
    });
  }
  const saving = pending && operation === 'save';
  const publishing = pending && operation === 'publish';
  const spinner = (
    <span
      aria-hidden
      className="loading loading-spinner size-4 motion-reduce:animate-none"
    />
  );
  return (
    <AdminFrame
      label={t('title')}
      title={t('title')}
      titleBadge={
        <span
          role="status"
          className={cn(
            'badge badge-soft shrink-0',
            status === 'live'
              ? 'badge-success'
              : status === 'draft'
                ? 'badge-info'
                : 'badge-warning',
          )}
        >
          {t(status)}
        </span>
      }
      subtitle={t('subtitle')}
      action={
        <div className="flex max-w-full flex-wrap items-center gap-2 max-sm:[&>*]:btn-sm">
          <a
            className="btn btn-soft btn-primary rounded-full"
            aria-disabled={invalid || pending}
            href={
              invalid || pending
                ? undefined
                : `/${locale}/showcase-preview?selection=${encodeURIComponent(serialized)}`
            }
            target="_blank"
            rel="noopener noreferrer"
            title={t('previewHint')}
          >
            <Eye size={17} aria-hidden />
            {t('preview')}
          </a>
          <AdminActionButton
            type="button"
            className="btn btn-soft btn-success rounded-full px-5"
            pending={saving}
            pendingLabel={labels('saving')}
            disabled={invalid || pending}
            onClick={() => save('save')}
          >
            {t('save')}
          </AdminActionButton>
          <GradientButton
            type="button"
            icon={
              publishing ? (
                spinner
              ) : (
                <BsRocketTakeoff className="ltr:rotate-180" />
              )
            }
            aria-busy={publishing}
            aria-label={publishing ? t('publishing') : undefined}
            disabled={invalid || pending}
            onClick={() => save('publish')}
          >
            {t('publish')}
          </GradientButton>
        </div>
      }
    >
      <fieldset className="min-w-0 p-4 sm:p-5" disabled={pending}>
        <div className="mb-4 rounded-box border border-base-content/10 bg-base-100/80 px-4 py-2">
          <SizeSwitch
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
      </fieldset>
    </AdminFrame>
  );
}
