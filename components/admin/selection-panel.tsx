'use client';
import { useId, useState } from 'react';
import { useLocale, useFormatter, useTranslations } from 'next-intl';
import { GripVertical, X } from 'lucide-react';
import { ImagePreview } from '@/components/ui/image-preview';
import { reorderShowcase } from '@/lib/home-products';
import { cn } from '@/lib/utils';
import { colors } from './size-switch';
import entry from '@/components/store/product-entry.module.css';
export const panel =
  'min-w-0 rounded-[1.4rem] border border-base-content/10 bg-base-100/85 p-3 shadow-sm sm:p-4';
export const header =
  'relative flex min-h-24 items-center overflow-hidden rounded-2xl ps-4 pe-32 sm:pe-36';

export function SelectionMode({
  manual,
  index,
  onChange,
}: {
  manual: boolean;
  index: number;
  onChange: (manual: boolean) => void;
}) {
  const group = useId();
  const t = useTranslations('showcase');
  const color = colors[index];
  return (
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
            name={group}
            className="sr-only"
            checked={manual === isManual}
            onChange={() => onChange(isManual)}
          />
          {t(isManual ? 'manual' : 'automatic')}
        </label>
      ))}
    </fieldset>
  );
}
type Item = {
  id: string;
  nameFa: string;
  nameEn: string;
  image: string | null;
};
export function SelectionRows({
  shown,
  ids,
  manual,
  index,
  isCategories = false,
  twoColumns = false,
  onChange,
}: {
  shown: Item[];
  ids: string[];
  manual: boolean;
  index: number;
  isCategories?: boolean;
  twoColumns?: boolean;
  onChange: (ids: string[]) => void;
}) {
  const locale = useLocale();
  const name = (item: Item) => (locale === 'fa' ? item.nameFa : item.nameEn);
  const format = useFormatter();
  const t = useTranslations('showcase');
  const color = colors[index];
  const [drag, setDrag] = useState<{
    start: number;
    row: number;
    distance: number;
  } | null>(null);
  const [offset, setOffset] = useState(0);
  function move(row: number, to: number) {
    onChange(reorderShowcase(ids, row, to));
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
    <ol
      key={String(manual)}
      className={cn(
        '[--storefront-entry-duration:250ms]',
        twoColumns && !manual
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
              transitionDelay: drag ? undefined : Math.min(row, 6) * 35 + 'ms',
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
                          Math.min(delta, (ids.length - 1 - row) * d.distance),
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
                    onChange(ids.filter((id) => id !== product.id))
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
  );
}
