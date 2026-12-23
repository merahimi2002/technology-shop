'use client';

import { Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { PiShoppingCartFill, PiShoppingCartLight } from 'react-icons/pi';
import { TbScale, TbScaleFilled } from 'react-icons/tb';
import { cn } from '@/lib/utils';
import {
  selectionKey,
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

export function ProductCardActions({
  product,
  cartVariant,
  soldOut,
  vertical = false,
}: {
  product: StorefrontSelection;
  cartVariant?: Pick<StorefrontSelection, 'variant' | 'image'>;
  soldOut: boolean;
  vertical?: boolean;
}) {
  const t = useTranslations('categories.productActions');
  const { selections, toggle, pending } = useStorefrontSelections();

  return (
    <div
      className={cn(
        'z-20 flex items-center',
        vertical ? 'relative shrink-0 flex-col' : 'absolute end-2 top-1',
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
