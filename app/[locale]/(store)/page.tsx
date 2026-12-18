import { Suspense } from 'react';
import { LatestProducts } from '@/components/store/latest-products';
import { ProductHero } from '@/components/store/product-hero';
import {
  StorefrontCategories,
  StorefrontCategorySection,
} from '@/components/store/storefront-categories';
import { getStoreCategories } from '@/lib/store-navigation';
import '@/styles/hero.css';

async function HomeCategories({
  params,
}: Pick<PageProps<'/[locale]'>, 'params'>) {
  const { locale } = await params;
  return <StorefrontCategories categories={await getStoreCategories(locale)} />;
}

export default function Home({ params }: PageProps<'/[locale]'>) {
  return (
    <main
      id="main-content"
      data-storefront-home
      tabIndex={-1}
      className="min-h-[70vh] flex-1 outline-none"
    >
      <ProductHero />
      <StorefrontCategorySection>
        <Suspense fallback={<StorefrontCategories />}>
          <HomeCategories params={params} />
        </Suspense>
      </StorefrontCategorySection>
      <Suspense fallback={null}>
        <LatestProducts params={params} />
      </Suspense>
    </main>
  );
}
