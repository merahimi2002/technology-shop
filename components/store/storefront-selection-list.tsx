'use client';

import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ImagePreview } from '@/components/ui/image-preview';
import {
  selectionPath,
  useStorefrontSelections,
  type StorefrontCollection,
} from './storefront-selections';

export function StorefrontSelectionList({
  collection,
  onNavigate,
  limit,
}: {
  collection: StorefrontCollection;
  onNavigate: () => void;
  limit?: number;
}) {
  const { selections, remove } = useStorefrontSelections();
  const locale = useLocale();
  const t = useTranslations('productSelections');

  return (
    <ul className="mt-4 divide-y divide-base-300">
      {selections[collection].slice(0, limit).map(({ href, name, image }) => (
        <li key={href} className="flex items-center gap-3 py-3">
          <Link
            href={`/${locale}${selectionPath(href)}`}
            className="flex min-w-0 flex-1 items-center gap-3 hover:text-primary"
            onNavigate={onNavigate}
          >
            <span className="size-12 shrink-0">
              <ImagePreview image={image} size={48} />
            </span>
            <span className="text-sm font-medium wrap-anywhere">{name}</span>
          </Link>
          <button
            type="button"
            className="btn btn-error btn-soft btn-square btn-sm"
            aria-label={t('removeProduct', { name })}
            title={t('removeProduct', { name })}
            onClick={() => remove(collection, { href, name, image })}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
