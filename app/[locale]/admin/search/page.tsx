import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import { createTranslator } from 'next-intl';
import {
  ArrowRight,
  ChevronRight,
  FileText,
  Search,
  SearchX,
} from 'lucide-react';
import { CategoryThumbnail } from '@/components/admin/category-thumbnail';
import { AccountAvatar } from '@/components/store/account-avatar';
import { ImagePreview } from '@/components/ui/image-preview';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { productImageUrl } from '@/lib/admin/product-image-config';
import { listUsers, parseUserFilters } from '@/lib/admin/users';
import { getDb } from '@/lib/db';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';

const pages = [
  ['', 'admin.dashboard'],
  ['/users', 'admin.heading'],
  ['/slider-products', 'sliderProducts.title'],
  ['/articles', 'articles.title'],
  ['/best-sellers', 'bestSellers.title'],
  ['/category-showcase', 'showcase.title'],
  ['/home-products', 'homeProducts.title'],
  ['/home-categories', 'homeCategories.title'],
  ['/products', 'adminProducts.heading'],
  ['/products/new', 'adminProducts.newProduct'],
  ['/categories', 'adminProducts.categories'],
  ['/categories/new', 'adminProducts.newCategory'],
  ['/settings/theme', 'siteSettings.title'],
  ['/settings/theme', 'siteSettings.theme'],
] as const;

const resultsSurface =
  'min-w-0 rounded-box border border-base-content/10 bg-base-100';
const resultsLayout = 'grid min-w-0 gap-4 sm:gap-5';
const resultGrid =
  'grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] gap-2.5 px-3 pb-3 sm:px-4 sm:pb-4';
const resultTile =
  'flex min-h-[4.25rem] min-w-0 items-center gap-3 rounded-box border px-3 py-2.5';
type SearchItem = {
  key: string;
  href: string;
  label: string;
  detail: string;
  visual: ReactNode;
};

type SearchParams = PageProps<'/[locale]/admin/search'>['searchParams'];

function SearchEmpty({
  message,
  hasQuery = false,
}: {
  message: string;
  hasQuery?: boolean;
}) {
  const Icon = hasQuery ? SearchX : Search;

  return (
    <div
      className={`${resultsSurface} grid min-h-52 place-items-center p-8 text-center`}
    >
      <div className="grid w-full max-w-sm justify-items-center gap-4">
        <span className="grid size-14 place-items-center rounded-full border border-secondary/25 bg-secondary/12 text-secondary">
          <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="wrap-anywhere text-sm leading-7 text-base-content/80">
          {message}
        </p>
      </div>
    </div>
  );
}

function SearchSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      className={`${resultsLayout} motion-reduce:[&_.skeleton]:animate-none`}
    >
      <span className="sr-only">{label}</span>
      {[0, 1].map((group) => (
        <div key={group} className={resultsSurface} aria-hidden="true">
          <div className="px-3 py-3 sm:px-4">
            <div className="flex h-8 items-center">
              <div className="skeleton h-4 w-24" />
            </div>
          </div>
          <div className={resultGrid}>
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className={`${resultTile} border-base-content/10 bg-base-200/50`}
              >
                <div className="skeleton size-10 shrink-0 rounded-box" />
                <div className="grid w-full max-w-36 gap-2">
                  <div className="skeleton h-3.5 w-full" />
                  <div className="skeleton h-2.5 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

async function SearchResults({
  locale,
  query,
}: {
  locale: string;
  query: string;
}) {
  const viewer = await requireAdminUser(locale, '/search');
  const t = searchTranslator(locale);
  if (!query) return <SearchEmpty message={t('admin.searchPrompt')} />;

  const root = `/${locale}/admin`;
  const contains = query.replace(/[\\%_]/g, '\\$&');
  const match = { contains, mode: 'insensitive' } as const;
  const nameMatches = [{ nameFa: match }, { nameEn: match }, { slug: match }];
  const db = getDb();
  const [products, categories, { users, total: userTotal }] = await Promise.all(
    [
      db.product.findMany({
        where: { OR: [...nameMatches, { variants: { some: { sku: match } } }] },
        select: {
          id: true,
          nameFa: true,
          nameEn: true,
          slug: true,
          images: {
            orderBy: { position: 'asc' },
            take: 1,
            select: { path: true },
          },
        },
        orderBy: { id: 'asc' },
        take: 11,
      }),
      db.category.findMany({
        where: { OR: nameMatches },
        select: {
          id: true,
          nameFa: true,
          nameEn: true,
          slug: true,
          imagePath: true,
        },
        orderBy: { slug: 'asc' },
        take: 11,
      }),
      listUsers(parseUserFilters({ q: query, pageSize: '10' }), viewer.role),
    ],
  );
  const localizedName = (item: { nameFa: string; nameEn: string }) =>
    locale === 'fa' ? item.nameFa : item.nameEn;
  const listQuery = new URLSearchParams({ q: query });
  const groups = [
    {
      id: 'pages',
      title: t('admin.searchSections'),
      moreHref: null,
      items: pages
        .map(([path, key]) => ({ label: t(key), path }))
        .filter(({ label, path }) =>
          `${label} ${path}`.toLowerCase().includes(query.toLowerCase()),
        )
        .map(({ label, path }): SearchItem => ({
          label,
          href: root + path,
          key: label,
          detail: '/admin' + path,
          visual: (
            <span className="grid size-full place-items-center rounded-box bg-info/15 text-[color:color-mix(in_oklab,var(--color-info)_58%,var(--color-base-content))]">
              <FileText className="size-4.5" strokeWidth={1.75} />
            </span>
          ),
        })),
    },
    {
      id: 'products',
      title: t('adminProducts.heading'),
      moreHref: products.length > 10 ? `${root}/products?${listQuery}` : null,
      items: products.slice(0, 10).map((product): SearchItem => ({
        key: product.id,
        label: localizedName(product),
        href: `${root}/products/${encodeURIComponent(product.id)}`,
        detail: product.slug,
        visual: (
          <ImagePreview
            image={productImageUrl(product.images[0]?.path)}
            size={40}
          />
        ),
      })),
    },
    {
      id: 'categories',
      title: t('adminProducts.categories'),
      moreHref:
        categories.length > 10 ? `${root}/categories?${listQuery}` : null,
      items: categories.slice(0, 10).map((category): SearchItem => ({
        key: category.id,
        label: localizedName(category),
        href: `${root}/categories/new?edit=${encodeURIComponent(category.id)}`,
        detail: category.slug,
        visual: (
          <CategoryThumbnail
            id={category.id}
            path={category.imagePath}
            name=""
          />
        ),
      })),
    },
    {
      id: 'users',
      title: t('admin.heading'),
      moreHref: userTotal > 10 ? `${root}/users?${listQuery}` : null,
      items: users.map((user): SearchItem => ({
        key: user.id,
        label: user.name || user.email || t('account.title'),
        href: `${root}/users?${new URLSearchParams({ q: user.email || user.name || query })}`,
        detail: t(`account.roles.${user.role}`),
        visual: <AccountAvatar name={user.name} image={user.image} size={40} />,
      })),
    },
  ].filter(({ items }) => items.length);

  if (!groups.length) {
    return (
      <SearchEmpty
        hasQuery
        message={t('admin.searchNoResults', { query: `\u2068${query}\u2069` })}
      />
    );
  }

  return (
    <div className={resultsLayout}>
      {groups.map(({ id, title, items, moreHref }) => (
        <section
          key={id}
          aria-labelledby={`search-${id}`}
          className={resultsSurface}
        >
          <header className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-3 sm:px-4">
            <h2
              id={`search-${id}`}
              className="flex min-h-8 min-w-0 items-center text-base font-bold"
            >
              {title}
            </h2>
            {moreHref && (
              <Link
                href={moreHref}
                className="btn btn-soft btn-secondary btn-sm min-h-11 max-w-full justify-start text-start whitespace-normal focus-visible:outline-secondary"
              >
                {t('admin.searchMore', { section: title })}
                <ArrowRight
                  className="size-4 shrink-0 rtl:rotate-180"
                  aria-hidden="true"
                />
              </Link>
            )}
          </header>
          <ul className={resultGrid} role="list">
            {items.map(({ key, label, href, detail, visual }) => (
              <li key={key} className="min-w-0">
                <Link
                  href={href}
                  className={`${resultTile} group h-full border-primary/28 border-s-2 border-s-accent/65 bg-primary/11 text-start hover:border-primary/55 hover:border-s-accent hover:bg-primary/18 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary motion-safe:transition-colors`}
                >
                  <span className="block size-10 shrink-0" aria-hidden="true">
                    {visual}
                  </span>
                  <span className="grid min-w-0 flex-1 justify-items-start gap-0.5">
                    <bdi className="text-sm leading-6 font-bold wrap-anywhere">
                      {label}
                    </bdi>
                    <bdi className="text-xs leading-5 wrap-anywhere text-base-content/65">
                      {detail}
                    </bdi>
                  </span>
                  <span
                    className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 text-base-content group-hover:bg-primary/25 group-focus-visible:bg-primary/25 motion-safe:transition-colors"
                    aria-hidden="true"
                  >
                    <ChevronRight className="size-4 rtl:rotate-180" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

async function SearchContent({
  locale,
  searchParams,
}: {
  locale: string;
  searchParams: SearchParams;
}) {
  const { q: query } = parseUserFilters(await searchParams);
  const t = searchTranslator(locale);

  return (
    <>
      {query && (
        <div className="mb-3 text-start">
          <span className="inline-flex max-w-full items-center gap-2 rounded-field bg-info/12 px-2.5 py-1 text-sm leading-6 font-medium text-base-content/85">
            <Search
              className="size-4 shrink-0 text-info-content dark:text-info"
              aria-hidden="true"
            />
            <bdi className="min-w-0 wrap-anywhere">{query}</bdi>
          </span>
        </div>
      )}
      <Suspense
        key={query}
        fallback={<SearchSkeleton label={t('account.loading')} />}
      >
        <SearchResults locale={locale} query={query} />
      </Suspense>
    </>
  );
}

export default async function Page({
  params,
  searchParams,
}: PageProps<'/[locale]/admin/search'>) {
  const { locale } = await params;
  const t = searchTranslator(locale);

  return (
    <div className="@container min-w-0 px-3 py-4 sm:px-5">
      <Suspense fallback={<SearchSkeleton label={t('account.loading')} />}>
        <SearchContent locale={locale} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function searchTranslator(locale: string) {
  return createTranslator({
    locale: locale === 'en' ? 'en' : 'fa',
    messages: locale === 'en' ? en : fa,
  });
}
