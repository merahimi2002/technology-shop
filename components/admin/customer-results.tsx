'use client';
import { AccountAvatar } from '@/components/store/account-avatar';
import type { ReactNode } from 'react';
import { CatalogGrid, gradients, useCatalogView } from './catalog-view';
import { TableCell, TableHead, TableRow } from '@/components/ui/table';
import entry from '@/components/store/product-entry.module.css';
import { cn } from '@/lib/utils';

export function CustomerCards({
  label,
  loading,
  count,
  children,
}: {
  label: string;
  loading: boolean;
  count: number;
  children: ReactNode;
}) {
  return (
    <div
      aria-busy={loading}
      className="mx-3 my-4 min-w-0 motion-reduce:[&_.skeleton]:animate-none sm:mx-5"
    >
      <CatalogGrid label={label} skeleton={loading}>
        {loading
          ? Array.from({ length: Math.max(1, count) }, (_, i) => (
              <li
                key={i}
                className="space-y-4 rounded-[1.4rem] border border-base-content/10 bg-base-100 px-4 pb-4"
              >
                <div className="skeleton -mx-4 h-28 rounded-t-[1.35rem] rounded-b-none" />
                <div className="skeleton h-5 w-3/4" />
                <div className="skeleton h-4 w-1/2" />
                <div className="skeleton mt-6 h-9 w-28" />
              </li>
            ))
          : children}
      </CatalogGrid>
    </div>
  );
}

export function CustomerIdentity({
  name,
  email,
  image,
}: {
  name: string;
  email: string | null;
  image: string | null;
}) {
  return (
    <div className="relative flex min-w-0 flex-col items-start gap-1">
      <span
        data-catalog-preview
        className="mb-1 block size-14 shrink-0 rounded-full bg-base-100 text-xl font-bold shadow-sm ring-4 ring-base-100"
      >
        <AccountAvatar name={name} image={image} size={56} />
      </span>
      <bdi className="max-w-full text-base font-extrabold wrap-anywhere">
        {name}
      </bdi>
      {email && (
        <bdi
          dir="ltr"
          className="max-w-full text-xs font-medium text-base-content/75 wrap-anywhere"
        >
          {email}
        </bdi>
      )}
    </div>
  );
}
export function CustomerRecord({
  index,
  heading,
  children,
  current = false,
}: {
  index: number;
  heading: ReactNode;
  children: ReactNode;
  current?: boolean;
}) {
  const cards = useCatalogView() === 'cards';
  if (cards)
    return (
      <li
        className={cn(
          'flex min-w-0 flex-col gap-3.5 rounded-[1.4rem] border bg-base-100 px-4 pb-4 text-start shadow-sm motion-safe:transition-shadow hover:shadow-md focus-within:shadow-md',
          current ? 'border-primary' : 'border-base-content/10',
        )}
      >
        <div
          data-customer-header
          className={cn(
            'relative isolate -mx-4 grid min-h-24 min-w-0 items-center overflow-hidden rounded-t-[1.35rem] bg-linear-to-l p-4 rtl:bg-linear-to-r',
            gradients[index % 3],
          )}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -end-10 -top-14 -z-10 size-36 rounded-full border-[20px] border-base-100/35 ring-1 ring-base-100/40 ring-offset-8 ring-offset-transparent"
          />
          {heading}
        </div>
        {children}
      </li>
    );
  return (
    <TableRow
      className={cn(
        entry.enter,
        current && 'bg-primary/12 hover:bg-primary/18',
      )}
      style={{ transitionDelay: Math.min(index, 8) * 30 + 'ms' }}
    >
      <TableHead
        scope="row"
        className={cn(
          'font-normal max-md:z-10 max-md:bg-base-200 md:static md:bg-transparent',
          current &&
            'max-md:bg-linear-to-r max-md:from-primary/12 max-md:to-primary/12',
        )}
      >
        {heading}
      </TableHead>
      {children}
    </TableRow>
  );
}

export function CustomerField({
  label,
  children,
  quote = false,
  compact = false,
  footer = false,
}: {
  label?: ReactNode;
  children: ReactNode;
  quote?: boolean;
  compact?: boolean;
  footer?: boolean;
}) {
  if (useCatalogView() === 'table') return <TableCell>{children}</TableCell>;
  return (
    <div
      className={cn(
        'min-w-0 text-sm wrap-anywhere',
        quote && 'rounded-xl border-s-2 border-primary/40 bg-base-200/55 p-3',
        compact && 'flex flex-wrap items-center justify-between gap-2',
        footer && 'mt-auto border-t border-base-content/10 pt-3',
        footer && label && 'flex flex-wrap items-center justify-between gap-2',
      )}
    >
      {label && (
        <div
          className={cn(
            'flex items-center gap-2 text-xs font-semibold text-base-content/70',
            !compact && !footer && 'mb-2',
          )}
        >
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

export function openCustomerDialog(dialog: HTMLDialogElement | null) {
  if (!dialog) return;
  dialog.showModal();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  dialog.querySelectorAll('.modal-box > *').forEach((item, index) => {
    item.animate(
      [
        { opacity: 0, translate: '0 10px' },
        { opacity: 1, translate: '0 0' },
      ],
      {
        duration: 320,
        delay: index * 40,
        easing: 'cubic-bezier(0.23,1,0.32,1)',
        fill: 'backwards',
      },
    );
  });
}
