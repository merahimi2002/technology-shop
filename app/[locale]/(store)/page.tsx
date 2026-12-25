import { HomeMotion, HomeTexture } from '@/components/store/home-motion';
import { Suspense } from 'react';
import { CategoryShowcase } from '@/components/store/category-showcase';
import { Readings } from '@/components/store/readings';
import { BestSellers } from '@/components/store/best-sellers';
import { LatestProducts } from '@/components/store/latest-products';
import { ProductHero } from '@/components/store/product-hero';
import {
  StorefrontCategories,
  StorefrontCategorySection,
} from '@/components/store/storefront-categories';
import { listSlides } from '@/lib/home-slides';
import { localizedSlide } from '@/lib/home-slide';
import { getHomeCategories } from '@/lib/store-navigation';
import '@/styles/hero.css';
import '@/styles/home-textures.css';

async function Slider({ params }: Pick<PageProps<'/[locale]'>, 'params'>) {
  const { locale } = await params;
  const slides = (await listSlides().catch(() => [])).map((slide) =>
    localizedSlide(slide, locale),
  );
  return (
    <ProductHero
      key={slides.map((item) => item.image).join(',')}
      slides={slides}
    />
  );
}

async function HomeCategories({
  params,
}: Pick<PageProps<'/[locale]'>, 'params'>) {
  const { locale } = await params;
  return <StorefrontCategories categories={await getHomeCategories(locale)} />;
}

export default function Home({ params }: PageProps<'/[locale]'>) {
  return (
    <main
      id="main-content"
      data-storefront-home
      tabIndex={-1}
      className="min-h-[70vh] flex-1 outline-none"
    >
      <Suspense
        fallback={
          <div
            aria-hidden
            className="skeleton min-h-[640px] rounded-b-[40px] motion-reduce:animate-none"
          />
        }
      >
        <Slider params={params} />
      </Suspense>
      <HomeMotion>
        <div className="relative isolate">
          <HomeTexture pattern="halftone" />
          <StorefrontCategorySection>
            <Suspense fallback={<StorefrontCategories />}>
              <HomeCategories params={params} />
            </Suspense>
          </StorefrontCategorySection>
        </div>
        <Suspense fallback={null}>
          <LatestProducts params={params} />
        </Suspense>
        <Suspense fallback={null}>
          <BestSellers params={params} />
        </Suspense>
        <Suspense fallback={null}>
          <Readings params={params} />
        </Suspense>
        <Suspense fallback={null}>
          <CategoryShowcase params={params} />
        </Suspense>
      </HomeMotion>
    </main>
  );
}
