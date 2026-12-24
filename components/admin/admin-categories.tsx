'use client';
import { useCategoryView } from './category-view';
import { useState } from 'react';
import { SizeSwitch, colors } from './size-switch';
import { cn } from '@/lib/utils';
import entry from '@/components/store/product-entry.module.css';
import Link from 'next/link';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { CategoryDeleteButton } from './category-delete-button';
import { CategoryThumbnail } from './category-thumbnail';
import { useLocale, useTranslations, useFormatter } from 'next-intl';
import { FolderTree, Hash, Package, Pencil } from 'lucide-react';
import { Pagination } from '@/components/pagination';
import {
  TableViewport,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
const columns = [1, 2, 3, 4] as const;
const grids = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 @2xl:grid-cols-2',
  3: 'grid-cols-1 @2xl:grid-cols-2 @4xl:grid-cols-3',
  4: 'grid-cols-1 @2xl:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4',
};
const gradients = [
  'from-secondary/25 to-secondary/10',
  'from-primary/20 to-primary/5',
  'from-accent/20 to-accent/5',
];
type Category = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  imagePath: string | null;
  _count: { products: number };
};
export function AdminCategories({
  categories,
  page,
  pages,
  pageSize,
  total,
  searchQuery = '',
  loading = false,
}: {
  categories: Category[];
  page: number;
  pages: number;
  pageSize: number;
  total?: number;
  searchQuery?: string;
  loading?: boolean;
}) {
  const t = useTranslations('adminProducts');
  const locale = useLocale();
  const format = useFormatter();
  const view = useCategoryView();
  const card = view === 'cards';
  const [perRow, setPerRow] = useState<(typeof columns)[number]>(3);
  const preview = useSkeletonPreview();
  const skeleton = loading || preview;
  const rows: Category[] = categories.length
    ? categories
    : skeleton
      ? Array.from({ length: Math.min(5, pageSize) }, (_, index) => ({
          id: 'loading-' + index,
          slug: '',
          nameFa: '',
          nameEn: '',
          imagePath: null,
          _count: { products: 0 },
        }))
      : [];

  const productCount = (c: Category, index = 0) =>
    skeleton ? (
      <span className="skeleton inline-block h-6 w-8 rounded-full" />
    ) : (
      <Link
        className={cn(
          'badge badge-soft',
          card ? colors[index % 3].badge : 'badge-primary',
        )}
        title={t('heading')}
        aria-label={t('categoryProducts', {
          name: locale === 'fa' ? c.nameFa : c.nameEn,
        })}
        href={`/${locale}/admin/products?category=${c.id}`}
      >
        {card && <Package size={14} aria-hidden />}
        {format.number(c._count.products)} {view === 'cards' && t('heading')}
      </Link>
    );
  const controls = (c: Category) => (
    <div className={cn('flex items-center gap-2', card && 'ms-auto')}>
      {skeleton ? (
        <>
          <span
            className={
              card
                ? 'skeleton h-10 w-24 rounded-full'
                : 'skeleton size-8 rounded-field'
            }
          />
          <span className="skeleton size-8 rounded-field" />
        </>
      ) : (
        <>
          <span
            className="tooltip tooltip-primary tooltip-top focus-within:tooltip-open"
            data-tip={t('editCategory')}
          >
            <Link
              href={`/${locale}/admin/categories/new?edit=${c.id}`}
              className={
                card
                  ? 'btn btn-soft rounded-full'
                  : 'btn btn-square btn-sm btn-soft btn-primary'
              }
              aria-label={t('editCategory')}
            >
              <Pencil size={18} aria-hidden="true" />
              {card && t('edit')}
            </Link>
          </span>
          <CategoryDeleteButton
            card={card}
            category={{
              id: c.id,
              slug: c.slug,
              nameFa: c.nameFa,
              nameEn: c.nameEn,
              imagePath: c.imagePath,
            }}
          />
        </>
      )}
    </div>
  );
  return (
    <div
      aria-busy={skeleton || undefined}
      className="motion-reduce:[&_.skeleton]:animate-none"
    >
      {skeleton && (
        <span role="status" className="sr-only">
          {t('loadingCategories')}
        </span>
      )}
      {view === 'cards' ? (
        <div className="@container p-4 sm:p-5">
          <div className="mb-4 rounded-box border border-base-content/10 bg-base-100/80 px-4 py-2">
            <SizeSwitch
              label={t('cardsPerRow')}
              choices={columns}
              value={perRow}
              onChange={setPerRow}
            />
          </div>
          <ul
            aria-label={t('categories')}
            aria-hidden={skeleton || undefined}
            className={cn('grid gap-4', grids[perRow])}
          >
            {rows.map((c, index) => {
              const name = locale === 'fa' ? c.nameFa : c.nameEn;
              return (
                <li
                  key={c.id}
                  className={cn(
                    'flex min-w-0 flex-col gap-4 rounded-[1.4rem] border border-base-content/10 bg-base-100/85 p-3 shadow-sm sm:p-4',
                    entry.enter,
                  )}
                >
                  <div
                    className={cn(
                      'relative flex min-h-28 items-center overflow-hidden rounded-2xl bg-linear-to-l ps-4 pe-24 rtl:bg-linear-to-r',
                      gradients[index % 3],
                    )}
                  >
                    <div className="absolute end-2 top-1/2 -translate-y-1/2 rounded-box bg-base-100/60 p-1 ring-1 ring-base-100/70">
                      {skeleton ? (
                        <span className="skeleton block size-20 rounded-box" />
                      ) : (
                        <CategoryThumbnail
                          large
                          id={c.id}
                          path={c.imagePath}
                          name={name}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      {skeleton ? (
                        <>
                          <span className="skeleton block h-5 w-3/4" />
                          <span className="skeleton mt-2 block h-3 w-1/2" />
                        </>
                      ) : (
                        <>
                          <h2
                            className="line-clamp-2 text-lg font-extrabold wrap-anywhere"
                            title={name}
                          >
                            <bdi>{name}</bdi>
                          </h2>
                          <p
                            title={c.slug}
                            className="mt-1 truncate text-sm text-base-content/65"
                          >
                            <bdi dir="ltr">{c.slug}</bdi>
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                    {productCount(c, index)}
                    {controls(c)}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <TableViewport className="mx-3 mt-4 mb-3 sm:mx-5 sm:mb-5">
          <Table
            aria-label={t('categories')}
            aria-hidden={skeleton || undefined}
            className={`[&_tbody_:is(th,td)]:text-start! ${locale === 'fa' ? '[&_tbody_[dir]]:text-right' : '[&_tbody_[dir]]:text-left'}`}
          >
            <TableHeader>
              <TableRow>
                <TableHead className="w-[30%]">
                  <span className="flex items-center gap-2">
                    <FolderTree size={16} aria-hidden="true" />
                    {t('category')}
                  </span>
                </TableHead>
                <TableHead>
                  <span className="flex items-center gap-2">
                    <Hash size={16} aria-hidden="true" />
                    {t('slug')}
                  </span>
                </TableHead>
                <TableHead>
                  <span className="flex items-center gap-2">
                    <Package size={16} aria-hidden="true" />
                    {t('heading')}
                  </span>
                </TableHead>
                <TableHead className="w-28">
                  <span className="flex items-center gap-2">
                    <Pencil size={16} aria-hidden="true" />
                    {t('edit')}
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => (
                <TableRow key={c.id}>
                  <th
                    scope="row"
                    className="font-normal md:static md:bg-transparent"
                  >
                    <div className="flex items-center gap-3">
                      {skeleton ? (
                        <span className="skeleton size-10 shrink-0 rounded-box" />
                      ) : (
                        <CategoryThumbnail
                          key={c.imagePath}
                          id={c.id}
                          path={c.imagePath}
                          name={locale === 'fa' ? c.nameFa : c.nameEn}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        {skeleton ? (
                          <span className="skeleton block h-4 w-32 max-w-full" />
                        ) : (
                          <>
                            <span
                              dir="auto"
                              className={`block truncate font-semibold ${locale === 'fa' ? 'text-right' : 'text-left'}`}
                            >
                              {locale === 'fa' ? c.nameFa : c.nameEn}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </th>
                  <TableCell>
                    {skeleton ? (
                      <span className="skeleton block h-4 w-36 max-w-full" />
                    ) : (
                      <span
                        dir="ltr"
                        className={`block truncate ${locale === 'fa' ? 'text-right' : 'text-left'}`}
                      >
                        {c.slug}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{productCount(c)}</TableCell>
                  <TableCell>{controls(c)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableViewport>
      )}
      {!skeleton && !categories.length && (
        <p className="p-6 text-center text-sm text-base-content/60">
          {t(searchQuery ? 'noMatchingCategories' : 'categoryFirst')}
        </p>
      )}
      <div
        inert={skeleton}
        className="border-t border-base-content/10 px-6 py-4 sm:px-8"
      >
        <Pagination
          total={total}
          pathname={`/${locale}/admin/categories`}
          query={
            searchQuery
              ? new URLSearchParams({ q: searchQuery }).toString()
              : ''
          }
          page={page}
          pageCount={pages}
          pageSize={pageSize}
        />
      </div>
    </div>
  );
}
