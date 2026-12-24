'use client';
import { SearchableSelect } from '@/components/ui/searchable-select';

import { CatalogGrid, gradients, useCatalogView } from './catalog-view';
import { cn } from '@/lib/utils';
import entry from '@/components/store/product-entry.module.css';
import Link from 'next/link';
import Form from 'next/form';
import { useRouter } from 'next/navigation';
import { useLocale, useFormatter, useTranslations } from 'next-intl';
import { ProductRatingStars } from '@/components/store/product-rating-stars';
import {
  MessageSquareText,
  MessageCircleQuestionMark,
  Package,
  Pencil,
  Search,
} from 'lucide-react';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { ProductDeleteButton } from './product-delete-button';
import { ImagePreview } from '@/components/ui/image-preview';
import { productImageUrl } from '@/lib/admin/product-image-config';
import {
  TableViewport,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Pagination } from '@/components/pagination';
import {
  productStatuses,
  type ProductInput,
  type parseProductFilters,
} from '@/lib/admin/product-input';
type Category = { id: string; slug: string; nameFa: string; nameEn: string };
type Props = {
  filters: ReturnType<typeof parseProductFilters>;
  categories: Category[];
  products: (ProductInput & {
    coverPath: string | null;
    pendingReviewCount: number;
    pendingQuestionCount: number;
  })[];
  total?: number;
  loading?: boolean;
  page: number;
  pages: number;
};

export function AdminProducts({
  filters,
  categories,
  products,
  total,
  page,
  pages,
  loading = false,
}: Props) {
  const t = useTranslations('adminProducts');
  const productText = useTranslations('productDetails');
  const locale = useLocale();
  const format = useFormatter();
  const router = useRouter();
  const preview = useSkeletonPreview();
  const skeleton = loading || preview;
  const path = `/${locale}/admin/products`;
  const query = new URLSearchParams({
    q: filters.q,
    status: filters.status,
    category: filters.category,
  });
  const localized = (item: { nameFa: string; nameEn: string }) =>
    locale === 'fa' ? item.nameFa : item.nameEn;
  const filterGroups = [
    {
      field: 'status',
      label: t('status'),
      reset: t('allStatuses'),
      options: productStatuses.map((status) => ({
        value: status,
        label: t(`statuses.${status}`),
      })),
    },
    {
      field: 'category',
      label: t('category'),
      reset: t('allCategories'),
      options: categories.map((category) => ({
        value: category.id,
        label: localized(category),
        keywords: locale === 'fa' ? category.nameEn : category.nameFa,
      })),
    },
  ] as const;
  const activeQuery = new URLSearchParams(query);
  activeQuery.set('pageSize', String(filters.pageSize));

  const cards = useCatalogView() === 'cards';
  const skeletonCount = loading
    ? Math.min(5, filters.pageSize)
    : products.length;
  const renderProduct = (product: Props['products'][number], index: number) => {
    const category = categories.find((item) => item.id === product.categoryId);
    const active = product.variants.filter((v) => v.isActive);
    const price = active.reduce<string | null>(
      (min, v) =>
        min === null || BigInt(v.price) < BigInt(min) ? v.price : min,
      null,
    );
    const categoryName = category && localized(category);
    const status = (
      <span
        className={`badge badge-soft whitespace-nowrap ${product.status === 'ACTIVE' ? 'badge-success' : product.status === 'ARCHIVED' ? 'badge-neutral' : 'badge-warning'}`}
      >
        {t(`statuses.${product.status}`)}
      </span>
    );
    const priceLabel =
      price === null ? (
        t('noActiveVariant')
      ) : (
        <>
          {format.number(BigInt(price))}{' '}
          <span className="text-xs text-base-content/60">{t('irr')}</span>
        </>
      );
    const rating = (
      <div className="flex items-center gap-2 whitespace-nowrap">
        <ProductRatingStars score={product.rating ?? 0} size={12} />
        <span className="sr-only">
          {product.rating == null
            ? productText('noRating')
            : productText('ratingLabel', {
                score: format.number(product.rating, {
                  maximumFractionDigits: 2,
                }),
              })}
        </span>
      </div>
    );
    const stock = format.number(active.reduce((n, v) => n + v.stock, 0));
    const variants = format.number(product.variants.length);
    const actions = (
      <div className="flex items-center gap-2">
        {(
          [
            {
              route: 'questions',
              Icon: MessageCircleQuestionMark,
              count: product.pendingQuestionCount,
              pending: 'pendingQuestions',
            },
            {
              route: 'reviews',
              Icon: MessageSquareText,
              count: product.pendingReviewCount,
              pending: 'pendingReviews',
            },
          ] as const
        ).map(({ route, Icon, count, pending }) => {
          const label = count > 0 ? t(pending, { count }) : productText(route);
          return (
            <span
              key={route}
              className={`tooltip tooltip-top focus-within:tooltip-open ${route === 'questions' ? 'tooltip-info' : 'tooltip-secondary'}`}
              data-tip={label}
            >
              <Link
                href={`/${locale}/admin/${route}?product=${encodeURIComponent(product.id)}`}
                aria-label={`${label} — ${localized(product)}`}
                className={`btn btn-square btn-sm btn-soft relative ${route === 'questions' ? 'btn-info' : 'btn-secondary'}`}
              >
                <Icon size={16} aria-hidden="true" />
                {count > 0 && (
                  <span
                    aria-hidden="true"
                    className="badge badge-xs badge-warning absolute -top-2 -end-1"
                  >
                    {format.number(count)}
                  </span>
                )}
              </Link>
            </span>
          );
        })}
        <span
          className="tooltip tooltip-primary tooltip-top focus-within:tooltip-open"
          data-tip={t('edit')}
        >
          <Link
            href={`${path}/${product.id}`}
            className="btn btn-square btn-sm btn-soft btn-primary"
            aria-label={t('editProduct', {
              name: localized(product),
            })}
          >
            <Pencil size={16} aria-hidden="true" />
          </Link>
        </span>
        <ProductDeleteButton
          id={product.id}
          updatedAt={product.updatedAt}
          name={localized(product)}
        />
      </div>
    );

    if (cards)
      return (
        <li
          key={product.id}
          className="flex min-w-0 flex-col gap-3 rounded-[1.4rem] border border-base-content/10 bg-base-100/85 p-3 shadow-sm sm:p-4"
        >
          <div
            className={cn(
              'flex min-h-28 items-center gap-2 rounded-2xl bg-linear-to-l ps-4 pe-2 rtl:bg-linear-to-r',
              gradients[index % 3],
            )}
          >
            <div className="min-w-0 flex-1">
              <h2
                className="line-clamp-2 text-lg font-extrabold wrap-anywhere"
                title={localized(product)}
              >
                <bdi>{localized(product)}</bdi>
              </h2>
              <p
                className="mt-1 truncate text-sm text-base-content/65"
                title={product.slug}
              >
                <bdi dir="ltr">{product.slug}</bdi>
              </p>
            </div>
            <span
              data-catalog-preview
              className="size-22 shrink-0 rounded-box bg-base-100/60 p-1 ring-1 ring-base-100/70 [&_img]:p-1.5"
            >
              <ImagePreview
                image={productImageUrl(product.coverPath)}
                alt={localized(product)}
                size={80}
              />
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span
              className="min-w-0 truncate text-base-content/70"
              title={categoryName}
            >
              {categoryName}
            </span>
            {status}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="wrap-anywhere">{priceLabel}</strong>
            {rating}
          </div>
          <dl className="mt-auto flex flex-wrap justify-between gap-2 rounded-box bg-base-200/60 px-3 py-2 text-sm">
            <div className="flex gap-2">
              <dt className="text-base-content/70">{t('stock')}</dt>
              <dd className="font-bold">{stock}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-base-content/70">{t('variants')}</dt>
              <dd className="font-bold">{variants}</dd>
            </div>
          </dl>
          <div className="flex justify-end pt-1">{actions}</div>
        </li>
      );
    return (
      <TableRow
        key={product.id}
        className={cn(entry.enter, 'hover:bg-base-content/5')}
        style={{ transitionDelay: Math.min(index, 8) * 30 + 'ms' }}
      >
        <th
          scope="row"
          className="max-w-64 font-normal md:static md:bg-transparent"
        >
          <div className="flex min-h-10 items-center gap-3">
            <span className="size-10 shrink-0 text-primary">
              <ImagePreview
                image={productImageUrl(product.coverPath)}
                alt={localized(product)}
                size={40}
              />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block truncate font-semibold">
                {localized(product)}
              </span>
              <span
                dir="ltr"
                className={`mt-1 block truncate text-xs font-normal text-base-content/50 ${locale === 'fa' ? 'text-right' : 'text-left'}`}
              >
                {product.slug}
              </span>
            </div>
          </div>
        </th>
        <TableCell className="whitespace-nowrap">{categoryName}</TableCell>
        <TableCell>{status}</TableCell>
        <TableCell className="whitespace-nowrap">{priceLabel}</TableCell>
        <TableCell>{rating}</TableCell>
        <TableCell>{stock}</TableCell>
        <TableCell>{variants}</TableCell>
        <TableCell>{actions}</TableCell>
      </TableRow>
    );
  };
  return (
    <div
      aria-busy={skeleton || undefined}
      className="min-w-0 p-4 motion-reduce:[&_.skeleton]:animate-none sm:p-5"
    >
      {skeleton && (
        <span role="status" className="sr-only">
          {t('loading')}
        </span>
      )}
      {!loading && !categories.length && (
        <p role="status" className="alert alert-info mb-4 text-sm">
          {t('categoryFirst')}
        </p>
      )}
      <div inert={skeleton} className="mb-4 grid min-w-0 gap-3">
        <Form
          action={path}
          scroll={false}
          role="search"
          aria-label={t('search')}
          className="input w-full rounded-full bg-base-200/80 sm:max-w-md"
        >
          <button
            type="submit"
            aria-label={t('search')}
            className="btn btn-ghost btn-circle btn-xs shrink-0 text-primary"
          >
            <Search size={18} aria-hidden="true" />
          </button>
          <input
            type="search"
            name="q"
            aria-label={t('search')}
            defaultValue={filters.q}
            key={filters.q}
            maxLength={120}
            className="text-start"
            placeholder={t('searchPlaceholder')}
          />
          <input type="hidden" name="status" value={filters.status} />
          <input type="hidden" name="category" value={filters.category} />
          <input type="hidden" name="pageSize" value={filters.pageSize} />
        </Form>
        <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
          {filterGroups.map(({ field, label, reset, options }, index) => {
            const otherFilters = new URLSearchParams(activeQuery);
            otherFilters.delete(field);
            return (
              <div
                key={field}
                className="flex min-w-0 max-w-full items-center gap-3"
              >
                {index > 0 && (
                  <div
                    className="divider divider-horizontal divider-secondary mx-0 my-0 hidden self-stretch sm:flex"
                    aria-hidden="true"
                  />
                )}
                <span className="shrink-0 text-base font-bold text-base-content">
                  {label}
                </span>
                {field === 'category' ? (
                  <SearchableSelect
                    label={label}
                    options={options}
                    allLabel={reset}
                    value={filters.category}
                    onChange={(value) => {
                      const next = new URLSearchParams(otherFilters);
                      next.delete('page');
                      if (value) next.set(field, value);
                      router.push(`${path}?${next}`, { scroll: false });
                    }}
                  />
                ) : (
                  <Form
                    key={activeQuery.toString()}
                    action={path}
                    scroll={false}
                    aria-label={label}
                    className="filter min-w-0 gap-y-1 [&_input[type=radio]]:max-w-full [&_input[type=radio]]:truncate"
                    onChange={(event) => event.currentTarget.requestSubmit()}
                    onReset={(event) => {
                      event.preventDefault();
                      router.push(`${path}?${otherFilters}`, { scroll: false });
                    }}
                  >
                    {Array.from(otherFilters, ([key, value]) => (
                      <input key={key} type="hidden" name={key} value={value} />
                    ))}
                    <input
                      type="reset"
                      value="×"
                      aria-label={reset}
                      className="btn btn-square btn-sm btn-soft btn-error"
                    />
                    {options.map((option) => (
                      <input
                        key={option.value}
                        type="radio"
                        name={field}
                        value={option.value}
                        aria-label={option.label}
                        title={option.label}
                        defaultChecked={filters[field] === option.value}
                        className="btn btn-sm btn-soft btn-primary"
                      />
                    ))}
                  </Form>
                )}
              </div>
            );
          })}
          {(filters.q || filters.status || filters.category) && (
            <>
              <div
                className="divider divider-horizontal divider-secondary mx-0 my-0 hidden self-stretch sm:flex"
                aria-hidden="true"
              />
              <Link
                href={`${path}?pageSize=${filters.pageSize}`}
                scroll={false}
                className="btn btn-sm btn-soft btn-error"
              >
                {t('clear')}
              </Link>
            </>
          )}
        </div>
      </div>
      {cards ? (
        <CatalogGrid label={t('heading')} skeleton={skeleton}>
          {skeleton
            ? Array.from({ length: skeletonCount }, (_, index) => (
                <li
                  key={index}
                  className="flex flex-col gap-3 rounded-[1.4rem] border border-base-content/10 p-3 sm:p-4"
                >
                  <div className="skeleton h-28 rounded-2xl" />
                  <div className="skeleton h-6 w-3/4" />
                  <div className="skeleton h-6 w-1/2" />
                  <div className="skeleton h-9 rounded-box" />
                  <div className="flex justify-end gap-2 pt-1">
                    {Array.from({ length: 4 }, (_, i) => (
                      <span key={i} className="skeleton size-8 rounded-field" />
                    ))}
                  </div>
                </li>
              ))
            : products.map(renderProduct)}
        </CatalogGrid>
      ) : (
        <TableViewport>
          <Table
            aria-label={t('heading')}
            aria-hidden={skeleton || undefined}
            className="min-w-[59rem]"
          >
            <TableHeader>
              <TableRow>
                <TableHead className="w-64 max-md:group-data-[compact=true]/table:w-36">
                  {t('product')}
                </TableHead>
                <TableHead>{t('category')}</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead>{t('price')}</TableHead>
                <TableHead>{t('rating')}</TableHead>
                <TableHead>{t('stock')}</TableHead>
                <TableHead>{t('variants')}</TableHead>
                <TableHead className="w-48">{t('productOperations')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {skeleton
                ? Array.from(
                    {
                      length: skeletonCount,
                    },
                    (_, index) => (
                      <TableRow key={index}>
                        <th scope="row" className="md:static md:bg-transparent">
                          <div className="flex min-h-10 items-center gap-3">
                            <span className="skeleton size-10 shrink-0 rounded-box" />
                            <div className="min-w-0 flex-1">
                              <span className="skeleton block h-5 w-32 max-w-full" />
                              <span className="skeleton mt-1 block h-4 w-24 max-w-full" />
                            </div>
                          </div>
                        </th>
                        {[
                          'category',
                          'status',
                          'price',
                          'rating',
                          'stock',
                          'variants',
                        ].map((column) => (
                          <TableCell key={column}>
                            <span className="skeleton block h-5 w-16 max-w-full" />
                          </TableCell>
                        ))}
                        <TableCell>
                          <div className="flex gap-2">
                            <span className="skeleton size-8 rounded-field" />
                            <span className="skeleton size-8 rounded-field" />
                            <span className="skeleton size-8 rounded-field" />
                            <span className="skeleton size-8 rounded-field" />
                          </div>
                        </TableCell>
                      </TableRow>
                    ),
                  )
                : products.map(renderProduct)}
            </TableBody>
          </Table>
        </TableViewport>
      )}
      {!loading && !products.length && (
        <div className="grid justify-items-center gap-3 px-4 py-20 text-center text-base-content/60">
          <Package size={36} aria-hidden="true" />
          <p>{t('empty')}</p>
        </div>
      )}
      <div inert={skeleton}>
        <Pagination
          total={total}
          className="mt-5"
          pathname={path}
          query={query.toString()}
          page={page}
          pageCount={pages}
          pageSize={filters.pageSize}
        />
      </div>
    </div>
  );
}
