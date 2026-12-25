import { HomeMotion } from '@/components/store/home-motion';
import { Suspense } from 'react';
import { CategoryBanner } from '@/components/store/category-banner';
import { Readings } from '@/components/store/readings';
import banner from '@/public/articles/archive-banner.webp';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';

type Props = PageProps<'/[locale]/articles'>;
async function Archive({ params, searchParams }: Props) {
  const { locale } = await params;
  const messages = locale === 'fa' ? fa : en;
  return (
    <>
      <div className="mx-auto w-[calc(100%_-_64px)] [@media(max-width:1023px)]:w-[calc(100%_-_40px)]">
        <CategoryBanner
          locale={locale}
          title={messages.articles.archive}
          label={messages.brand.name}
          description={messages.articles.subtitle}
          image={banner}
          homeHref={'/' + locale}
          homeLabel={messages.brand.homeLabel}
          breadcrumbsLabel={messages.categories.breadcrumbs}
          brandLabel={messages.brand.name}
        />
      </div>
      <Readings params={params} searchParams={searchParams} />
    </>
  );
}
export default function ArticlesPage(props: Props) {
  return (
    <main
      data-product-motion
      id="main-content"
      tabIndex={-1}
      className="w-full min-w-0 flex-1 py-6 outline-none lg:py-8"
    >
      <HomeMotion>
        <Suspense fallback={null}>
          <Archive {...props} />
        </Suspense>
      </HomeMotion>
    </main>
  );
}
