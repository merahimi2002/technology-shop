'use client';
import {
  openCustomerDialog,
  CustomerCards,
  CustomerIdentity,
  CustomerRecord,
  CustomerField,
} from './customer-results';
import { useCatalogView } from './catalog-view';

import { useId, useRef, useState } from 'react';
import { ModalCloseButton } from '@/components/modal-close-button';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Heart,
  Scale,
  ShoppingCart,
  UserRound,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { AccountAvatar } from '@/components/store/account-avatar';
import { ImagePreview } from '@/components/ui/image-preview';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableViewport,
} from '@/components/ui/table';

const columns = [
  { key: 'cart', Icon: ShoppingCart, badge: 'badge-primary' },
  { key: 'favorite', Icon: Heart, badge: 'badge-error' },
  { key: 'compare', Icon: Scale, badge: 'badge-secondary' },
] as const;
const customerCellClass =
  'font-normal max-md:z-10 max-md:bg-base-200 md:static md:bg-transparent';

type Selection = {
  id: string;
  text: string;
  image: string | null;
  quantity?: number;
};
export type AdminSelectionRow = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
} & Record<(typeof columns)[number]['key'], Selection[]>;

const pageSize = 6;
function SelectionList({
  items,
  number,
}: {
  items: Selection[];
  number: Intl.NumberFormat;
}) {
  return (
    <ul className="space-y-1.5">
      {items.map(({ id, text, image, quantity }) => (
        <li
          key={id}
          className="flex items-center gap-2 rounded-xl bg-base-200/60 p-1.5"
        >
          <span className="size-10 shrink-0 rounded-lg bg-base-100 p-1 motion-safe:transition-transform motion-safe:hover:scale-105">
            <ImagePreview image={image} size={48} />
          </span>
          <bdi className="min-w-0 flex-1 text-xs font-medium leading-5 wrap-anywhere">
            {text}
          </bdi>
          {quantity !== undefined && (
            <span
              dir="ltr"
              className="badge badge-soft badge-primary badge-sm shrink-0"
            >
              <X size={11} aria-hidden />
              {number.format(quantity)}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function SelectionPreview({
  items,
  label,
  customer,
  number,
}: {
  items: Selection[];
  label: string;
  customer: string;
  number: Intl.NumberFormat;
}) {
  const t = useTranslations();
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  if (items.length <= 2) return <SelectionList items={items} number={number} />;
  const term = query.trim().toLowerCase();
  const matches = term
    ? items.filter((item) => item.text.toLowerCase().includes(term))
    : items;
  const pages = Math.ceil(matches.length / pageSize);
  const action = t('adminSelections.viewAll');
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={label + ' · ' + action}
        onClick={() => {
          setOpen(true);
          openCustomerDialog(dialog.current);
        }}
        className="group flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 rounded-xl bg-base-200/60 p-2 text-start text-xs font-semibold text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <span aria-hidden className="flex -space-x-2 rtl:space-x-reverse">
          {items.slice(0, 3).map((item) => (
            <span
              key={item.id}
              className="block size-9 rounded-xl bg-base-100 p-1 ring-1 ring-base-300 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5"
            >
              <ImagePreview image={item.image} size={40} />
            </span>
          ))}
        </span>
        <span className="flex items-center gap-1">
          {action}
          <ChevronRight aria-hidden size={15} className="rtl:rotate-180" />
        </span>
      </button>
      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby={title}
        onClose={() => {
          setOpen(false);
          setPage(0);
          setQuery('');
        }}
      >
        <div className="modal-box glass-header flex max-h-[90dvh] flex-col gap-4 rounded-3xl p-4 text-start sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id={title} className="text-lg font-bold">
                {label}
              </h2>
              <bdi className="block text-sm wrap-anywhere text-base-content/70">
                {customer}
              </bdi>
            </div>
            <ModalCloseButton label={t('common.closeDialog')} />
          </div>
          <input
            type="search"
            className="input w-full shrink-0"
            aria-label={t('adminProducts.search')}
            placeholder={t('adminProducts.search')}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
          <div
            key={page + query}
            className="min-h-0 overflow-y-auto overscroll-contain pe-1"
          >
            {open && (
              <SelectionList
                items={matches.slice(page * pageSize, (page + 1) * pageSize)}
                number={number}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span role="status">
              {t('pagination.total', { count: matches.length })}
            </span>
            {pages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn btn-square btn-sm"
                  aria-label={t('pagination.previous')}
                  disabled={!page}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft
                    size={16}
                    className="rtl:rotate-180"
                    aria-hidden
                  />
                </button>
                <bdi className="tabular-nums">
                  {t('adminSelections.pageCount', { page: page + 1, pages })}
                </bdi>
                <button
                  type="button"
                  className="btn btn-square btn-sm"
                  aria-label={t('pagination.next')}
                  disabled={page + 1 >= pages}
                  onClick={() => setPage(page + 1)}
                >
                  <ChevronRight
                    size={16}
                    className="rtl:rotate-180"
                    aria-hidden
                  />
                </button>
              </div>
            )}
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button aria-label={t('common.closeDialog')}>
            {t('common.close')}
          </button>
        </form>
      </dialog>
    </>
  );
}
export function AdminSelectionsTable({ rows }: { rows?: AdminSelectionRow[] }) {
  const t = useTranslations('adminSelections');
  const unnamed = useTranslations('admin')('unnamed');
  const locale = useLocale();
  const preview = useSkeletonPreview();
  const loading = !rows || preview;
  const number = new Intl.NumberFormat(locale);

  const cards = useCatalogView() === 'cards';
  const records = loading
    ? null
    : rows.map((user, index) => (
        <CustomerRecord
          key={user.id}
          index={index}
          heading={
            cards ? (
              <CustomerIdentity
                name={user.name || unnamed}
                image={user.image}
                email={user.email}
              />
            ) : (
              <div className="flex min-w-0 items-center gap-3">
                <span
                  data-catalog-preview
                  className="avatar size-10 shrink-0 rounded-full ring-1 ring-base-content/10"
                >
                  <AccountAvatar
                    name={user.name}
                    image={user.image}
                    size={40}
                  />
                </span>
                <span className="min-w-0 wrap-anywhere">
                  {user.name && (
                    <span className="block font-semibold">{user.name}</span>
                  )}
                  {user.email && (
                    <bdi
                      dir="ltr"
                      className="block text-xs font-normal text-base-content/70"
                    >
                      {user.email}
                    </bdi>
                  )}
                </span>
              </div>
            )
          }
        >
          {columns.map(({ key, badge, Icon }) => (
            <CustomerField
              key={key}
              label={
                <>
                  <Icon size={15} aria-hidden />
                  {t(key)}
                  <span
                    className={`badge badge-soft badge-sm ms-auto ${badge}`}
                  >
                    {number.format(
                      user[key].reduce(
                        (total, item) => total + (item.quantity ?? 1),
                        0,
                      ),
                    )}
                  </span>
                </>
              }
            >
              {user[key].length ? (
                cards ? (
                  <SelectionPreview
                    items={user[key]}
                    label={t(key)}
                    customer={user.name || user.email || unnamed}
                    number={number}
                  />
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {user[key].map(({ id, text, image, quantity }) => (
                      <li key={id} className="relative">
                        <span className="tooltip tooltip-primary tooltip-top focus-within:tooltip-open">
                          <span
                            aria-hidden="true"
                            className="tooltip-content max-w-48 text-center whitespace-normal wrap-anywhere"
                          >
                            <bdi>{text}</bdi>
                          </span>
                          <span
                            tabIndex={0}
                            role="img"
                            aria-label={text}
                            className="block size-12 motion-safe:transition-transform motion-safe:hover:scale-105 motion-safe:focus-visible:scale-105 rounded-box border border-base-300 p-0.5 focus-visible:outline-2 focus-visible:outline-primary"
                          >
                            <ImagePreview image={image} size={48} />
                          </span>
                        </span>
                        {quantity !== undefined && (
                          <span
                            className={`badge badge-soft badge-xs pointer-events-none absolute -end-1 -bottom-1 ${badge}`}
                          >
                            {number.format(quantity)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <span className="text-sm text-base-content/60">
                  {t('empty')}
                </span>
              )}
            </CustomerField>
          ))}
        </CustomerRecord>
      ));
  if (cards)
    return (
      <CustomerCards
        key={JSON.stringify(rows?.map((row) => row.id))}
        label={t('title')}
        loading={loading}
        count={rows?.length ?? 4}
      >
        {rows?.length ? (
          records
        ) : (
          <li className="col-span-full py-12 text-center">{t('empty')}</li>
        )}
      </CustomerCards>
    );
  return (
    <TableViewport
      className="mx-3 mt-4 mb-3 sm:mx-5 sm:mb-5"
      aria-busy={loading}
    >
      <Table>
        <TableHeader>
          <tr>
            <TableHead>
              <span className="flex items-center gap-2">
                <UserRound size={16} aria-hidden="true" />
                {t('customer')}
              </span>
            </TableHead>
            {columns.map(({ key, Icon }) => (
              <TableHead key={key}>
                <span className="flex items-center gap-2">
                  <Icon size={16} aria-hidden="true" />
                  {t(key)}
                </span>
              </TableHead>
            ))}
          </tr>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from(
              { length: Math.max(1, rows?.length ?? 4) },
              (_, index) => (
                <TableRow key={index}>
                  <TableHead scope="row" className={customerCellClass}>
                    <div className="skeleton h-10 w-4/5 motion-reduce:animate-none" />
                  </TableHead>
                  {columns.map(({ key }) => (
                    <TableCell key={key}>
                      <div className="skeleton h-8 w-3/4 motion-reduce:animate-none" />
                    </TableCell>
                  ))}
                </TableRow>
              ),
            )
          ) : rows.length ? (
            records
          ) : (
            <TableRow>
              <TableCell
                colSpan={4}
                className="py-12 text-center text-base-content/65"
              >
                {t('empty')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableViewport>
  );
}
