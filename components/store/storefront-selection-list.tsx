'use client';

import { useProductMotion } from './home-motion';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ImagePreview } from '@/components/ui/image-preview';
import {
  selectionKey,
  selectionPath,
  useStorefrontSelections,
  type StorefrontCollection,
  type StorefrontSelection,
} from './storefront-selections';

export function StorefrontSelectionList({
  collection,
  onNavigate,
  renderDetails,
  renderPrice,
  renderImageBadge,
  limit,
  layout = 'compact',
}: {
  collection: StorefrontCollection;
  onNavigate?: () => void;
  renderDetails?: (
    item: StorefrontSelection,
    removeButton: ReactNode,
  ) => ReactNode;
  renderPrice?: (item: StorefrontSelection) => ReactNode;
  renderImageBadge?: (item: StorefrontSelection) => ReactNode;
  limit?: number;
  layout?: 'compact' | 'cards';
}) {
  const { selections, remove, pending } = useStorefrontSelections();
  const locale = useLocale();
  const t = useTranslations('productSelections');
  const motion = useProductMotion();
  const cards = layout === 'cards';

  return (
    <ul className={cards ? 'grid gap-4' : 'mt-4 divide-y divide-base-300'}>
      {selections[collection].slice(0, limit).map((item) => {
        const { href, name, image } = item;
        const variant = collection === 'cart' ? item.variant : undefined;
        const model = variant
          ? t('model', { model: variant.model })
          : undefined;
        const color = variant?.color
          ? t('color', { color: variant.color })
          : undefined;
        const removeLabel = t('removeProduct', {
          name: [name, model, color].filter(Boolean).join(' · '),
        });

        const removeButton = (
          <button
            type="button"
            className="btn btn-error btn-soft btn-square btn-sm"
            aria-label={removeLabel}
            title={removeLabel}
            disabled={pending}
            onClick={() => remove(collection, item)}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        );

        return (
          <li
            key={selectionKey(collection, item)}
            className={
              cards
                ? 'rounded-box min-w-0 border border-base-300 bg-base-100 p-3 shadow-sm focus-within:border-primary/40 xl:p-5'
                : 'py-3'
            }
          >
            <div className="flex items-center gap-3">
              <Link
                href={`/${locale}${selectionPath(href)}`}
                className="flex min-w-0 flex-1 items-center gap-3 hover:text-primary"
                onNavigate={onNavigate}
              >
                <span
                  ref={cards ? motion : null}
                  data-home-reveal={cards ? 'thumbnail' : undefined}
                  className={
                    cards
                      ? 'relative size-24 shrink-0 sm:size-32 [&>span:first-child]:bg-linear-to-br [&>span:first-child]:from-primary/14 [&>span:first-child]:to-secondary/10 [&_img]:min-h-0 [&_img]:min-w-0 [&>span:first-child]:grid-rows-[minmax(0,1fr)] [&>span:first-child]:grid-cols-[minmax(0,1fr)] [&>span:first-child]:p-2'
                      : 'size-12 shrink-0'
                  }
                >
                  <ImagePreview image={image} size={cards ? 160 : 48} />
                  {renderImageBadge?.(item)}
                </span>
                <span className="min-w-0 space-y-0.5 wrap-anywhere">
                  <span
                    className={
                      cards
                        ? 'block text-base leading-snug font-bold sm:text-lg'
                        : 'block text-sm font-medium'
                    }
                  >
                    {name}
                  </span>
                  <span
                    className={cards ? 'mt-2 flex flex-wrap gap-1.5' : 'block'}
                  >
                    {[model, color].map(
                      (label, index) =>
                        label && (
                          <span
                            key={index}
                            className={
                              cards
                                ? 'badge badge-soft h-auto max-w-full rounded-full py-1 text-xs leading-snug whitespace-normal'
                                : 'block text-xs text-base-content/70'
                            }
                          >
                            {label}
                          </span>
                        ),
                    )}
                  </span>
                </span>
              </Link>
              {renderPrice ? renderPrice(item) : removeButton}
            </div>
            {renderDetails?.(item, removeButton)}
          </li>
        );
      })}
    </ul>
  );
}
