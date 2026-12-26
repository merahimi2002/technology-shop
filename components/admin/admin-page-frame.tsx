'use client';

import { CatalogViewProvider, CatalogViewSwitch } from './catalog-view';
import Link from 'next/link';
import { IoArrowRedoSharp } from 'react-icons/io5';
import { GradientButton } from '@/components/gradient-button';
import { Plus } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { LayoutDashboard } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Title } from '@/components/title';
import { Subtitle } from '@/components/subtitle';

export function AdminPageFrame({
  page,
  action,
  children,
}: {
  action?: ReactNode;
  page:
    | 'users'
    | 'theme'
    | 'products'
    | 'categories'
    | 'selections'
    | 'reviews'
    | 'questions';
  children: ReactNode;
}) {
  const t = useTranslations();
  const pathname = usePathname();
  const editing = useSearchParams().has('edit');
  const locale = useLocale();
  const catalogList =
    (page === 'categories' || page === 'products') &&
    pathname === `/${locale}/admin/${page}`;
  const headingKey =
    page === 'categories'
      ? pathname.endsWith('/categories/new')
        ? editing
          ? 'adminProducts.editCategory'
          : 'adminProducts.newCategory'
        : 'adminProducts.categories'
      : pathname.endsWith('/products/new')
        ? 'adminProducts.newProduct'
        : /\/products\/[^/]+$/.test(pathname)
          ? 'adminProducts.editPage'
          : 'adminProducts.heading';
  const users = page === 'users';
  const selections = page === 'selections';
  const feedbackHeading =
    page === 'reviews'
      ? 'productDetails.reviews'
      : page === 'questions'
        ? 'productDetails.questions'
        : null;
  const products = page === 'products' || page === 'categories';
  const title =
    feedbackHeading ??
    (products
      ? headingKey
      : selections
        ? 'adminSelections.title'
        : users
          ? 'admin.pageTitle'
          : 'siteSettings.theme');

  const customerList = users || selections || !!feedbackHeading;
  const frame = (
    <AdminFrame
      label={t(users ? 'admin.heading' : title)}
      title={t(title)}
      subtitle={t(
        products || feedbackHeading
          ? 'adminProducts.subtitle'
          : users || selections
            ? 'admin.pageSubtitle'
            : 'siteSettings.title',
      )}
      back={
        products && !catalogList
          ? {
              href: '/' + locale + '/admin/' + page,
              label: t(
                page === 'categories'
                  ? 'adminProducts.backToCategories'
                  : 'adminProducts.backToProducts',
              ),
            }
          : undefined
      }
      action={
        action ??
        (customerList ? (
          <CatalogViewSwitch />
        ) : (
          catalogList && (
            <div className="ms-auto flex flex-wrap items-center justify-end gap-2">
              <CatalogViewSwitch />
              <GradientButton href={`/${locale}/admin/${page}/new`}>
                <Plus size={18} aria-hidden="true" />
                {t(
                  page === 'categories'
                    ? 'adminProducts.newCategory'
                    : 'adminProducts.newProduct',
                )}
              </GradientButton>
            </div>
          )
        ))
      }
      description={page === 'theme' ? t('siteSettings.description') : undefined}
    >
      {children}
    </AdminFrame>
  );
  return customerList ? (
    <CatalogViewProvider>{frame}</CatalogViewProvider>
  ) : (
    frame
  );
}

export function AdminSearchPageFrame({ children }: { children: ReactNode }) {
  const t = useTranslations('admin');
  const title = t('searchResults');

  return (
    <AdminFrame label={title} title={title} subtitle={t('globalSearch')}>
      {children}
    </AdminFrame>
  );
}

export function AdminFrame({
  solid = false,
  label,
  title,
  titleBadge,
  subtitle,
  back,
  action,
  description,
  children,
}: {
  solid?: boolean;
  label: string;
  title: string;
  titleBadge?: ReactNode;
  subtitle: string;
  back?: { href: string; label: string };
  action?: ReactNode;
  description?: string;
  children: ReactNode;
}) {
  return (
    <main className="w-full min-w-0 flex-1 px-4 py-4 sm:px-6 lg:p-0">
      <section
        aria-label={label}
        className={
          solid
            ? 'min-w-0 min-h-full overflow-hidden rounded-[20px] bg-base-100'
            : 'glass-header min-w-0 overflow-hidden rounded-[20px]'
        }
      >
        <div
          data-admin-page-heading
          data-locale-motion
          className="border-b border-base-content/10 px-4 pt-5 pb-5 sm:px-5"
        >
          <Subtitle icon={<LayoutDashboard />} className="mb-1">
            {subtitle}
          </Subtitle>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {back || titleBadge ? (
              <div className="flex flex-wrap items-center gap-3">
                {back && (
                  <Link
                    href={back.href}
                    aria-label={back.label}
                    title={back.label}
                    className="inline-flex size-11 shrink-0 items-center justify-center text-accent focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <IoArrowRedoSharp
                      size={26}
                      aria-hidden="true"
                      className="ltr:-scale-x-100"
                    />
                  </Link>
                )}
                <Title as="h1">{title}</Title>
                {titleBadge}
              </div>
            ) : (
              <Title as="h1">{title}</Title>
            )}
            {action}
          </div>
          {description && (
            <p className="mt-3 text-sm leading-7 text-base-content/70">
              {description}
            </p>
          )}
        </div>
        {children}
      </section>
    </main>
  );
}
