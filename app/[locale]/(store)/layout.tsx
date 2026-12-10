import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/store/site-header';
import { StorefrontSelections } from '@/components/store/storefront-selections';
import { getStoreCategories } from '@/lib/store-navigation';

export default async function StoreLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: LayoutProps<'/[locale]'>['params'];
}) {
  const { locale } = await params;
  const categories = getStoreCategories(locale);

  return (
    <StorefrontSelections>
      <SiteHeader categories={categories} routeLocale={locale} />
      {children}
    </StorefrontSelections>
  );
}
