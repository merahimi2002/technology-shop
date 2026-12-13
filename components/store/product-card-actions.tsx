'use client';

import { Heart } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { PiShoppingCartFill, PiShoppingCartLight } from 'react-icons/pi';
import { TbScale, TbScaleFilled } from 'react-icons/tb';
import { GradientButton } from '@/components/gradient-button';
import { minimumComparisonProducts } from '@/lib/product-comparison';
import { cn } from '@/lib/utils';
import {
  selectionKey,
  selectionPath,
  useStorefrontSelections,
  type StorefrontSelection,
} from './storefront-selections';

const controls = [
  {
    key: 'compare',
    Icon: TbScale,
    SelectedIcon: TbScaleFilled,
    color: 'text-secondary',
  },
  {
    key: 'cart',
    Icon: PiShoppingCartLight,
    SelectedIcon: PiShoppingCartFill,
    color: 'text-primary',
  },
  { key: 'favorite', Icon: Heart, SelectedIcon: Heart, color: 'text-error' },
] as const;

export function ProductCardComparisonLink({ href }: { href: string }) {
  const locale = useLocale();
  const t = useTranslations('comparison');
  const {
    selections: { compare },
  } = useStorefrontSelections();
  const selected = compare.some(
    ({ href: selectedHref }) =>
      selectionPath(selectedHref) === selectionPath(href),
  );
  if (!selected || compare.length < minimumComparisonProducts) return null;

  return (
    <GradientButton
      href={`/${locale}/compare`}
      className="z-20 mt-1 self-start"
      icon={<TbScale />}
    >
      {t('open')}
    </GradientButton>
  );
}

export function ProductCardActions({
  product,
  cartVariant,
  soldOut,
}: {
  product: StorefrontSelection;
  cartVariant?: Pick<StorefrontSelection, 'variant' | 'image'>;
  soldOut: boolean;
}) {
  const t = useTranslations('categories.productActions');
  const { selections, toggle, pending } = useStorefrontSelections();

  return (
    <div
      className={cn(
        'absolute end-2 top-1 z-20 flex items-center',
        soldOut && 'opacity-65 grayscale',
      )}
    >
      {controls.map(({ key, Icon, SelectedIcon, color }) => {
        const selection =
          key === 'cart' ? { ...product, ...cartVariant } : product;
        const selected = selections[key].some(
          (item) => selectionKey(key, item) === selectionKey(key, selection),
        );
        const StateIcon = selected ? SelectedIcon : Icon;
        return (
          <button
            key={key}
            type="button"
            className={cn(
              'btn btn-ghost btn-square relative size-10 border-0! bg-transparent! shadow-none! enabled:hover:opacity-75 disabled:opacity-40',
              color,
            )}
            aria-label={t(selected ? `${key}Selected` : key)}
            aria-pressed={selected}
            disabled={soldOut || pending}
            title={t(selected ? `${key}Selected` : key)}
            onClick={() => toggle(key, selection)}
          >
            <StateIcon
              aria-hidden="true"
              size={19}
              className={
                key === 'favorite' && selected ? 'fill-current' : undefined
              }
            />
          </button>
        );
      })}
    </div>
  );
}
