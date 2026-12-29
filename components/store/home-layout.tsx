import { Suspense } from 'react';
import { HomeMotion, HomeTexture } from './home-motion';
import { CategoryShowcase } from './category-showcase';
import { Readings } from './readings';
import { LatestProducts } from './latest-products';
import { BestSellers } from './best-sellers';
import { ProductHero } from './product-hero';
import {
  StorefrontCategories,
  StorefrontCategorySection,
} from './storefront-categories';
import { listSlides } from '@/lib/home-slides';
import { localizedSlide } from '@/lib/home-slide';
import { getHomeCategories } from '@/lib/store-navigation';
import type { Block } from '@/lib/home-layout';
import '@/styles/hero.css';
import '@/styles/home-textures.css';

async function Slider({
  sliderId = 'home',
  count,
  locale,
  suffix,
}: {
  locale: string;
  sliderId?: string;
  count: number;
  suffix: string;
}) {
  const slides = (await listSlides(sliderId).catch(() => [])).slice(0, count);
  if (sliderId !== 'home' && !slides.length) return null;

  return (
    <ProductHero
      suffix={suffix}
      key={slides.map((s) => s.id).join()}
      slides={slides.map((s) => localizedSlide(s, locale))}
    />
  );
}
async function Categories({
  locale,
  ids,
  suffix,
}: {
  locale: string;
  ids?: string[];
  suffix: string;
}) {
  return (
    <StorefrontCategories
      suffix={suffix}
      categories={await getHomeCategories(
        locale,
        ids?.length ? { ids, count: 0 } : undefined,
      )}
    />
  );
}
export function HomeLayout({
  rows,
  locale,
}: {
  rows: Block[];
  locale: string;
}) {
  const params = Promise.resolve({ locale });
  const seen = new Set<string>();
  return (
    <main
      id="main-content"
      data-storefront-home
      tabIndex={-1}
      className="min-h-[70vh] flex-1 outline-none"
    >
      <HomeMotion>
        {rows
          .filter((m) => m.visible)
          .map((m) => {
            const suffix = seen.has(m.kind) ? '-' + m.id : '';
            seen.add(m.kind);
            const title = locale === 'fa' ? m.fa : m.en;
            const props = { params, suffix, title, embedded: true };
            const ids = m.custom ? m.ids : undefined;
            function section() {
              switch (m.kind) {
                case 'slider':
                  return (
                    <Suspense
                      fallback={
                        <div className="skeleton min-h-[640px] rounded-b-[40px] motion-reduce:animate-none" />
                      }
                    >
                      <Slider
                        sliderId={m.sliderId}
                        count={m.count}
                        locale={locale}
                        suffix={suffix}
                      />
                    </Suspense>
                  );
                case 'categories':
                  return (
                    <div className="relative isolate">
                      <HomeTexture pattern="halftone" />
                      <StorefrontCategorySection title={title} suffix={suffix}>
                        <Suspense
                          fallback={<StorefrontCategories suffix={suffix} />}
                        >
                          <Categories
                            locale={locale}
                            ids={ids}
                            suffix={suffix}
                          />
                        </Suspense>
                      </StorefrontCategorySection>
                    </div>
                  );
                case 'latest':
                  return (
                    <LatestProducts
                      {...props}
                      preview={ids ? { ids, count: m.count } : undefined}
                    />
                  );
                case 'best':
                  return (
                    <BestSellers
                      {...props}
                      preview={ids ? { ids, layout: 1 } : undefined}
                    />
                  );
                case 'readings':
                  return (
                    <Readings
                      {...props}
                      publishedIds={ids?.length ? ids : undefined}
                    />
                  );
                case 'showcase':
                  return (
                    <CategoryShowcase
                      {...props}
                      preview={
                        ids?.length
                          ? ids.map((category) => ({
                              category,
                              ids: [],
                              limit: m.count as 1 | 2 | 3,
                            }))
                          : undefined
                      }
                    />
                  );
              }
            }
            return (
              <div
                key={JSON.stringify(m)}
                data-module={m.id}
                className="contents"
              >
                <Suspense fallback={null}>{section()}</Suspense>
              </div>
            );
          })}
      </HomeMotion>
    </main>
  );
}
