import { GradientButton } from '@/components/gradient-button';
import Link from 'next/link';
import Image from 'next/image';
import { Suspense } from 'react';
import { ArrowLeft, BookOpen, Clock3 } from 'lucide-react';
import { createTranslator } from 'next-intl';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';
import { Title } from '@/components/title';
import { Subtitle } from '@/components/subtitle';
import { localArticle } from '@/lib/articles';
import { Pagination } from '@/components/pagination';
import {
  archivePage,
  homeArticleCount,
  listReadings,
} from '@/lib/article-data';
import { StorefrontReady, StorefrontLoading } from './storefront-loading';
import { StorefrontRetry } from './storefront-retry';
import { HomeItem } from './home-motion';

const grid = 'grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3';
type Search = PageProps<'/[locale]/articles'>['searchParams'];
function Skeleton({
  label,
  count = homeArticleCount,
}: {
  label: string;
  count?: number;
}) {
  return (
    <div
      className={grid + ' motion-reduce:[&_.skeleton]:animate-none'}
      role="status"
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-4">
          <div className="skeleton aspect-3/2 w-full rounded-3xl" />
          <div className="skeleton h-6 w-4/5" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-2/3" />
        </div>
      ))}
    </div>
  );
}
async function Cards({
  locale,
  searchParams,
  publishedIds,
  preview,
}: {
  locale: 'fa' | 'en';
  publishedIds?: string[];
  preview?: string[];
  searchParams?: Search;
}) {
  const t = createTranslator({
    locale,
    messages: locale === 'fa' ? fa : en,
    namespace: 'articles',
  });
  const archive = searchParams
    ? await archivePage((await searchParams).page).catch(() => null)
    : null;
  const rows = searchParams
    ? archive?.rows
    : await listReadings(preview, publishedIds).catch(() => null);
  const Heading = searchParams ? 'h2' : 'h3';
  return (
    <StorefrontReady
      preview={<Skeleton label={t('loading')} count={rows?.length} />}
    >
      {rows?.length ? (
        <ul className={grid}>
          {rows.map((row, index) => {
            const article = localArticle(row, locale, !!preview);
            return (
              <HomeItem
                effect="reading"
                key={article.slot}
                className="flex min-w-0 flex-col"
                delay={Math.min(index, 5) * 65}
              >
                <Link
                  href={article.href}
                  tabIndex={-1}
                  className="group flex flex-1 flex-col rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  <div
                    data-reveal-art
                    className="relative aspect-3/2 overflow-hidden rounded-3xl bg-base-200"
                  >
                    <div className="absolute inset-0">
                      <Image
                        src={article.image}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 33vw, 100vw"
                        unoptimized
                        className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                      />
                    </div>
                    <span
                      aria-hidden
                      data-reveal-light
                      className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent opacity-0"
                    />
                    <span
                      data-reveal-detail
                      className="absolute start-4 bottom-4 inline-flex rounded-full bg-base-100 shadow-sm"
                    >
                      <span className="badge badge-sm badge-accent badge-soft gap-1 rounded-full px-3 py-3">
                        <Clock3 size={13} aria-hidden />
                        {t('minutes', { count: article.minutes })}
                      </span>
                    </span>
                  </div>
                  <Heading
                    data-reveal-detail
                    className="mt-5 text-lg leading-relaxed font-bold wrap-anywhere group-hover:text-primary lg:text-xl"
                  >
                    {article.title}
                  </Heading>
                  <p
                    data-reveal-detail
                    className="mt-2 mb-4 line-clamp-3 text-sm leading-7 wrap-anywhere text-base-content/70"
                  >
                    {article.summary}
                  </p>
                </Link>
                <GradientButton
                  href={article.href}
                  icon={<ArrowLeft />}
                  className="self-start"
                  aria-label={t('read') + ' ' + article.title}
                >
                  {t('read')}
                </GradientButton>
              </HomeItem>
            );
          })}
        </ul>
      ) : (
        <StorefrontRetry message={t('unavailable')} />
      )}
      {archive && archive.pageCount > 1 && (
        <Pagination
          page={archive.page}
          pageCount={archive.pageCount}
          total={archive.total}
          pathname={'/' + locale + '/articles'}
          scroll
          className="mt-10"
        />
      )}
    </StorefrontReady>
  );
}

export async function Readings({
  params,
  title,
  suffix = '',
  searchParams,
  publishedIds,
  preview,
}: Pick<PageProps<'/[locale]'>, 'params'> & {
  title?: string;
  suffix?: string;
  publishedIds?: string[];
  preview?: string[];
  searchParams?: Search;
}) {
  const locale = (await params).locale === 'fa' ? 'fa' : 'en';
  const messages = (locale === 'fa' ? fa : en).articles;
  return (
    <section
      id={'articles' + suffix}
      aria-label={searchParams ? messages.archive : undefined}
      aria-labelledby={searchParams ? undefined : 'readings-title' + suffix}
      className={
        searchParams
          ? 'mx-auto mt-6 max-w-[90rem] px-5 pb-16 text-start [--storefront-entry-duration:280ms] sm:px-8 lg:mt-8 lg:px-16 lg:pb-24'
          : 'mx-auto max-w-[90rem] scroll-mt-48 px-5 pb-16 text-start [--storefront-entry-duration:320ms] sm:px-8 lg:px-16 lg:pb-36'
      }
    >
      {!searchParams && (
        <header className="mb-6 sm:mb-8">
          <Subtitle
            icon={<BookOpen />}
            delay={0.52}
            className="mb-4 text-xs sm:mb-[27px] sm:text-sm"
          >
            {messages.subtitle}
          </Subtitle>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Title as="h2" id={'readings-title' + suffix} delay={0.58}>
              {title || messages.title}
            </Title>

            <GradientButton
              href={'/' + locale + '/articles'}
              icon={<ArrowLeft />}
            >
              {messages.all}
            </GradientButton>
          </div>
        </header>
      )}
      <StorefrontLoading
        fallback={<Skeleton count={preview?.length} label={messages.loading} />}
      >
        <Suspense fallback={null}>
          <Cards
            preview={preview}
            publishedIds={publishedIds}
            locale={locale}
            searchParams={searchParams}
          />
        </Suspense>
      </StorefrontLoading>
    </section>
  );
}
