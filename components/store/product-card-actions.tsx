'use client';

import { Heart } from 'lucide-react';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PiShoppingCartFill, PiShoppingCartLight } from 'react-icons/pi';
import { TbScale, TbScaleFilled } from 'react-icons/tb';
import { cn } from '@/lib/utils';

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

export function ProductCardActions({ soldOut }: { soldOut: boolean }) {
  const t = useTranslations('categories.productActions');
  const [selected, setSelected] = useState({
    compare: false,
    cart: false,
    favorite: false,
  });

  return (
    <div
      className={cn(
        'absolute end-2 top-1 z-20 flex items-center',
        soldOut && 'opacity-65 grayscale',
      )}
    >
      {controls.map(({ key, Icon, SelectedIcon, color }) => {
        const StateIcon = selected[key] ? SelectedIcon : Icon;
        return (
          <button
            key={key}
            type="button"
            className={cn(
              'btn btn-ghost btn-square relative size-10 border-0! bg-transparent! shadow-none! enabled:hover:opacity-75 disabled:opacity-40',
              color,
            )}
            aria-label={t(selected[key] ? `${key}Selected` : key)}
            aria-pressed={selected[key]}
            disabled={soldOut}
            title={t(selected[key] ? `${key}Selected` : key)}
            onClick={() =>
              setSelected((previous) => ({
                ...previous,
                [key]: !previous[key],
              }))
            }
          >
            <StateIcon
              aria-hidden="true"
              size={19}
              className={
                key === 'favorite' && selected[key] ? 'fill-current' : undefined
              }
            />
          </button>
        );
      })}
    </div>
  );
}
