'use client';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { LayoutGrid, Table2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

type View = 'table' | 'cards';
const CategoryView = createContext<View>('table');
export function useCategoryView() {
  return useContext(CategoryView);
}
const ChangeView = createContext<(view: View) => void>(() => {});
export function CategoryViewProvider({
  children,
  initialView = 'table',
}: {
  children: ReactNode;
  initialView?: View;
}) {
  const [view, setView] = useState<View>(initialView);
  return (
    <CategoryView.Provider value={view}>
      <ChangeView.Provider value={setView}>{children}</ChangeView.Provider>
    </CategoryView.Provider>
  );
}
export function CategoryViewSwitch() {
  const t = useTranslations('adminProducts');
  const view = useCategoryView();
  const setView = useContext(ChangeView);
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
