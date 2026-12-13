'use client';

import { Eye, LayoutGrid, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { TbScale } from 'react-icons/tb';
import comparisonBanner from '@/public/products/tech-accessories-banner.webp';
import { ImagePreview } from '@/components/ui/image-preview';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@/components/ui/table';
import {
  comparisonBatchSize,
  minimumComparisonProducts,
  type ComparisonProduct,
} from '@/lib/product-comparison';
import { formatProductPrice } from '@/lib/product-price';
import { readProductSpecification } from '@/lib/product-specification';
import { CategoryBanner } from './category-banner';
import productEntry from './product-entry.module.css';
import { StorefrontLoading, StorefrontReady } from './storefront-loading';
import {
  selectionPath,
  useStorefrontSelections,
  type StorefrontSelection,
} from './storefront-selections';

const rowHeading =
  'sticky start-0 z-10 w-27 min-w-27 border-e border-base-300 bg-base-200 text-start whitespace-normal sm:w-44 sm:min-w-44';
const productColumn = 'min-w-36 sm:min-w-48';
const tableShell =
  'overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-sm';

function ComparisonSkeleton({ count }: { count: number }) {
  const t = useTranslations('comparison');
  return (
    <div role="status" aria-busy="true" className={tableShell}>
      <span className="sr-only">{t('loading')}</span>
      <div aria-hidden="true" className="flex">
        <div className={`${rowHeading} self-stretch p-3`}>
          <div className="skeleton h-4 w-full motion-reduce:animate-none" />
        </div>
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            className={`${productColumn} flex-1 space-y-3 border-e border-base-300 p-3`}
          >
            <div className="skeleton h-28 w-full motion-reduce:animate-none" />
            <div className="skeleton h-10 w-full motion-reduce:animate-none" />
            <div className="skeleton h-5 w-3/4 motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ComparisonTable({
  products,
  items,
}: {
  products: ComparisonProduct[];
  items: StorefrontSelection[];
}) {
  const locale = useLocale();
  const t = useTranslations();
  const { pending, remove } = useStorefrontSelections();
  const byPath = new Map(
    products.map((product) => [
      `/products/${encodeURIComponent(product.slug)}`,
      product,
    ]),
  );
  const columns = items.map((item) => {
    const path = selectionPath(item.href);
    const product = byPath.get(path);
    const specs = new Map<string, { title: string; value: string }>();
    for (const entry of product?.specifications ?? []) {
      const { title, value } = readProductSpecification(entry);
      if (!title.trim() || !value.trim()) continue;
      const key = title.trim().normalize('NFKC').toLocaleLowerCase(locale);
      const existing = specs.get(key);
      specs.set(key, {
        title,
        value: existing ? `${existing.value} · ${value}` : value,
      });
    }
    return { item, product, path, specs };
  });
  const labels = new Map<string, string>();
  for (const { specs } of columns) {
    for (const [key, { title }] of specs) {
      if (!labels.has(key)) labels.set(key, title);
    }
  }
  const rows = [
    {
      key: 'category',
      title: t('comparison.category'),
      values: columns.map(({ product }) => product?.category),
    },
    {
      key: 'price',
      title: t('comparison.price'),
      values: columns.map(
        ({ product }) =>
          product &&
          `${formatProductPrice(BigInt(product.price), locale)} ${t('categories.productToman')}`,
      ),
    },
    {
      key: 'stock',
      title: t('comparison.availability'),
      values: columns.map(
        ({ product }) =>
          product &&
          (product.inStock
            ? t('comparison.inStock')
            : t('categories.productOutOfStock')),
      ),
    },
    ...Array.from(labels, ([key, title]) => ({
      key: `spec-${key}`,
      title,
      values: columns.map(({ specs }) => specs.get(key)?.value),
    })),
  ];

  return (
    <div
      role="region"
      tabIndex={0}
      aria-label={t('comparison.title')}
      className={`${tableShell} ${productEntry.enter} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
    >
      <Table
        pinColumns={false}
        className="table-auto min-w-full table-zebra max-md:min-w-full [&_tbody_:is(th,td)]:py-3"
      >
        <thead className="bg-linear-to-b from-primary/12 to-base-100 text-base-content">
          <tr>
            <td aria-hidden="true" className={rowHeading} />
            {columns.map(({ item, product, path }) => {
              const name = product?.name ?? item.name;
              const removeLabel = t('productSelections.removeProduct', {
                name,
              });
              return (
                <TableCell
                  key={path}
                  className={`${productColumn} pb-2 align-top`}
                >
                  <div className="relative rounded-xl border border-primary/12 bg-base-100 p-2">
                    <div className="h-28 [&>span]:grid-cols-[minmax(0,1fr)] [&>span]:grid-rows-[minmax(0,1fr)] [&>span]:bg-linear-to-br [&>span]:from-primary/12 [&>span]:to-secondary/10 [&>span]:p-2 [&_img]:min-h-0 [&_img]:min-w-0 [&_img]:object-contain">
                      <ImagePreview image={product?.image} size={160} />
                    </div>
                    <div className="absolute end-1 top-1 flex gap-1">
                      {product && (
                        <Link
                          href={`/${locale}${path}`}
                          className="btn btn-primary btn-soft btn-square btn-sm"
                          aria-label={t('comparison.viewDetails', { name })}
                          title={t('comparison.viewDetails', { name })}
                        >
                          <Eye size={16} aria-hidden="true" />
                        </Link>
                      )}
                      <button
                        type="button"
                        className="btn btn-error btn-soft btn-square btn-sm"
                        aria-label={removeLabel}
                        title={removeLabel}
                        disabled={pending}
                        onClick={() => remove('compare', item)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </TableCell>
              );
            })}
          </tr>
          <tr>
            <TableHead
              className={`${rowHeading} align-bottom font-bold text-primary`}
            >
              {t('productDetails.specificationName')}
            </TableHead>
            {columns.map(({ item, product, path }) => {
              const name = product?.name ?? item.name;
              return (
                <TableHead
                  key={path}
                  className="border-e border-base-300/60 align-top whitespace-normal last:border-e-0"
                >
                  <div className="flex flex-col gap-1">
                    <bdi className="text-sm font-bold wrap-anywhere">
                      {name}
                    </bdi>
                    {!product && (
                      <span className="text-xs text-base-content/65">
                        {t('comparison.unavailable')}
                      </span>
                    )}
                  </div>
                </TableHead>
              );
            })}
          </tr>
        </thead>
        <TableBody>
          {rows.map(({ key, title, values }) => (
            <TableRow key={key}>
              <th scope="row" className={`${rowHeading} wrap-anywhere`}>
                <bdi>{title}</bdi>
              </th>
              {values.map((value, index) => (
                <TableCell
                  key={columns[index].path}
                  className="border-e border-base-300/60 wrap-anywhere last:border-e-0"
                >
                  {value ? (
                    key === 'stock' ? (
                      <span
                        className={`badge badge-soft h-auto whitespace-normal ${columns[index].product?.inStock ? 'badge-success' : 'badge-error'}`}
                      >
                        {value}
                      </span>
                    ) : (
                      <bdi
                        className={
                          key === 'price'
                            ? 'font-bold text-primary tabular-nums'
                            : undefined
                        }
                      >
                        {value}
                      </bdi>
                    )
                  ) : (
                    <span className="text-xs text-base-content/65">
                      {t('comparison.noValue')}
                    </span>
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function ComparisonResults({
  items,
  slugQuery,
}: {
  items: StorefrontSelection[];
  slugQuery: string;
}) {
  const locale = useLocale();
  const t = useTranslations();
  const [products, setProducts] = useState<ComparisonProduct[] | null>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const slugs = new URLSearchParams(slugQuery).getAll('slug');
    const requests: Promise<ComparisonProduct[]>[] = [];
    for (let i = 0; i < slugs.length; i += comparisonBatchSize) {
      const query = new URLSearchParams({ locale });
      for (const slug of slugs.slice(i, i + comparisonBatchSize))
        query.append('slug', slug);
      requests.push(
        fetch(`/api/products/compare?${query}`, {
          signal: controller.signal,
        }).then((response) => {
          if (!response.ok) throw new Error('Comparison request failed');
          return response.json();
        }),
      );
    }
    Promise.all(requests).then(
      (batches) => {
        if (!controller.signal.aborted) setProducts(batches.flat());
      },
      () => {
        if (!controller.signal.aborted) setProducts(null);
      },
    );
    return () => controller.abort();
  }, [attempt, locale, slugQuery]);

  const skeleton = <ComparisonSkeleton count={items.length} />;
  return (
    <StorefrontLoading key={attempt} fallback={skeleton}>
      {products !== undefined && (
        <StorefrontReady>
          {products === null ? (
            <div className="alert alert-soft alert-error">
              <p>{t('storeError.description')}</p>
              <button
                type="button"
                className="btn btn-error btn-soft btn-sm"
                onClick={() => {
                  setProducts(undefined);
                  setAttempt((previous) => previous + 1);
                }}
              >
                {t('storeError.retry')}
              </button>
            </div>
          ) : (
            <ComparisonTable items={items} products={products} />
          )}
        </StorefrontReady>
      )}
    </StorefrontLoading>
  );
}

export function ProductComparison() {
  const locale = useLocale();
  const t = useTranslations();
  const {
    pending,
    selections: { compare },
  } = useStorefrontSelections();
  const ready = compare.length >= minimumComparisonProducts;
  const query = new URLSearchParams(
    compare.map(({ href }) => [
      'slug',
      selectionPath(href).slice('/products/'.length),
    ]),
  ).toString();

  return (
    <>
      <div className="mx-auto w-[calc(100%_-_64px)] [@media(max-width:1023px)]:w-[calc(100%_-_40px)]">
        <CategoryBanner
          locale={locale}
          title={t('comparison.title')}
          label={t('navigation.allProducts')}
          description={t('comparison.bannerDescription')}
          image={comparisonBanner}
          homeHref={`/${locale}`}
          homeLabel={t('brand.homeLabel')}
          breadcrumbsLabel={t('categories.breadcrumbs')}
          brandLabel={t('brand.name')}
        />
      </div>
      <section
        aria-label={t('comparison.title')}
        className="mx-auto mt-6 max-w-[90rem] px-5 pb-16 text-start sm:px-8 lg:mt-8 lg:px-16 lg:pb-24"
      >
        {ready ? (
          <ComparisonResults
            key={`${locale}:${query}`}
            items={compare}
            slugQuery={query}
          />
        ) : pending && compare.length === 0 ? (
          <ComparisonSkeleton count={minimumComparisonProducts} />
        ) : (
          <div className="rounded-box grid justify-items-center gap-3 border border-base-300 bg-base-100 p-8 text-center">
            <TbScale size={34} aria-hidden="true" className="text-secondary" />
            <p>
              {t('comparison.minimum', { count: minimumComparisonProducts })}
            </p>
          </div>
        )}
        <div className="mt-4 flex justify-end">
          <Link
            href={`/${locale}/products`}
            className="btn btn-primary btn-soft rounded-full"
          >
            <LayoutGrid size={18} aria-hidden="true" />
            {t('navigation.allProducts')}
          </Link>
        </div>
      </section>
    </>
  );
}
