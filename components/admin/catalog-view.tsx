'use client';
import { useCatalogMotion } from './use-catalog-motion';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { LayoutGrid, Table2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { SizeSwitch } from './size-switch';
const columns = [1, 2, 3, 4] as const;
const grids = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 @2xl:grid-cols-2',
  3: 'grid-cols-1 @2xl:grid-cols-2 @4xl:grid-cols-3',
  4: 'grid-cols-1 @2xl:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4',
};
export const gradients = [
  'from-secondary/25 to-secondary/10',
  'from-primary/20 to-primary/5',
  'from-accent/20 to-accent/5',
];

type Count = (typeof columns)[number];
type View = 'table' | 'cards';
const CatalogView = createContext<{
  view: View;
  setView: (view: View) => void;
  perRow: Count;
  setPerRow: (n: Count) => void;
} | null>(null);
function useCatalogSettings() {
  const context = useContext(CatalogView);
  if (!context) throw new Error('Missing CatalogViewProvider');
  return context;
}
export function useCatalogView() {
  return useCatalogSettings().view;
}
export function CatalogViewProvider({
  children,
  initialView = 'table',
}: {
  children: ReactNode;
  initialView?: View;
}) {
  const [view, setView] = useState<View>(initialView);
  const [perRow, setPerRow] = useState<Count>(3);
  return (
    <CatalogView.Provider value={{ view, setView, perRow, setPerRow }}>
      {children}
    </CatalogView.Provider>
  );
}
export function CatalogViewSwitch() {
  const t = useTranslations('adminProducts');
  const { view, setView } = useCatalogSettings();
  const cards = view === 'cards';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={cards}
      aria-label={t('cardsView')}
      title={t(cards ? 'tableView' : 'cardsView')}
      onClick={() => setView(cards ? 'table' : 'cards')}
      className={cn(
        'relative inline-grid h-10 w-18.5 shrink-0 cursor-pointer grid-cols-2 place-items-center rounded-full border p-1 shadow-inner focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors motion-safe:duration-300',
        cards
          ? 'border-accent/35 bg-accent/10 hover:bg-accent/15 focus-visible:outline-accent'
          : 'border-primary/35 bg-primary/10 hover:bg-primary/15 focus-visible:outline-primary',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'absolute start-1.5 size-7 rounded-full shadow-md ring-1 ring-inset ring-white/25 motion-safe:transition-[translate,background-color,box-shadow] motion-safe:duration-300 motion-safe:ease-out',
          cards
            ? 'bg-accent shadow-accent/40'
            : 'translate-x-8 bg-primary shadow-primary/40 rtl:-translate-x-8',
        )}
      />
      <LayoutGrid
        size={16}
        aria-hidden
        className={
          cards ? 'relative text-accent-content' : 'relative text-primary'
        }
      />
      <Table2
        size={16}
        aria-hidden
        className={
          cards ? 'relative text-accent' : 'relative text-primary-content'
        }
      />
    </button>
  );
}

export function CatalogGrid({
  children,
  label,
  skeleton,
}: {
  children: ReactNode;
  label: string;
  skeleton: boolean;
}) {
  const { perRow, setPerRow } = useCatalogSettings();
  const { ref: motionRef, capture } = useCatalogMotion<HTMLUListElement>(
    perRow,
    skeleton,
  );
  const t = useTranslations('adminProducts');
  return (
    <div className="@container">
      <div className="mb-4 rounded-box border border-base-content/10 bg-base-100/80 px-4 py-2">
        <SizeSwitch
          label={t('cardsPerRow')}
          choices={columns}
          value={perRow}
          onChange={(n) => {
            capture();
            setPerRow(n);
          }}
        />
      </div>
      <ul
        ref={motionRef}
        aria-label={label}
        aria-hidden={skeleton || undefined}
        className={cn('grid gap-4', grids[perRow])}
      >
        {children}
      </ul>
    </div>
  );
}
