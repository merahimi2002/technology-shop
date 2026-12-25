import { HomeMotion, ArticleBlock } from '@/components/store/home-motion';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { validArticleSlot } from '@/lib/articles';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, ArrowRight } from 'lucide-react';
import { createTranslator } from 'next-intl';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';
import { Title } from '@/components/title';
import { Subtitle } from '@/components/subtitle';
import { getDb } from '@/lib/db';
import { articleBlocks, localArticle } from '@/lib/articles';
import {
  StorefrontReady,
  StorefrontLoading,
} from '@/components/store/storefront-loading';
import entry from '@/components/store/product-entry.module.css';

type Props = PageProps<'/[locale]/articles/[slot]'>;
async function Content({ params, searchParams }: Props) {
  await connection();
  const { slot, locale } = await params;
  if (!validArticleSlot(slot)) notFound();
  const draft = (await searchParams).draft === '1';
  if (draft) await requireAdminUser(locale, '/articles');
  const query = { where: { slot: Number(slot) } };
  const row = draft
    ? await getDb().homeArticle.findUnique(query)
    : await getDb().publishedArticle.findUnique(query);
  if (!row) notFound();
  const article = localArticle(row, locale, draft);
  const t = createTranslator({
    locale: locale === 'fa' ? 'fa' : 'en',
    messages: locale === 'fa' ? fa : en,
    namespace: 'articles',
  });
  return (
    <StorefrontReady>
      <article className="wrap-anywhere">
        <Link
          className="link link-hover inline-flex items-center gap-2 text-sm text-secondary"
          href={'/' + locale + '/articles'}
        >
          <ArrowRight aria-hidden size={16} className="ltr:rotate-180" />
          {t('back')}
        </Link>
        <header className="my-8 space-y-4">
          <Subtitle icon={<BookOpen />}>
            {t('title') + ' · ' + t('minutes', { count: article.minutes })}
          </Subtitle>
          <Title as="h1" delay={0.12}>
            {article.title}
          </Title>
          <p className="text-lg leading-9 text-base-content/75">
            {article.summary}
          </p>
        </header>
        <ArticleBlock as="div" className="overflow-hidden rounded-3xl">
          <Image
            src={article.image}
            alt=""
            width={1200}
            height={800}
            unoptimized
            loading="eager"
            className="aspect-3/2 w-full object-cover"
          />
        </ArticleBlock>
        <div
          className={
            entry.enter +
            ' mx-auto mt-8 max-w-2xl space-y-5 leading-9 sm:text-lg sm:leading-10'
          }
        >
          {articleBlocks(article.body).map((part, i) =>
            part.heading ? (
              <ArticleBlock
                as="h2"
                className="pt-4 text-xl font-bold text-primary sm:text-2xl"
                key={i}
              >
                {part.text}
              </ArticleBlock>
            ) : (
              <ArticleBlock as="p" key={i} className="whitespace-pre-line">
                {part.text}
              </ArticleBlock>
            ),
          )}
        </div>
      </article>
    </StorefrontReady>
  );
}
export default function Article(props: Props) {
  return (
    <main
      data-product-motion
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-4xl flex-1 px-5 pt-6 pb-20 text-start sm:px-10"
    >
      <HomeMotion>
        <StorefrontLoading
          fallback={
            <div
              aria-busy="true"
              className="space-y-6 motion-reduce:[&_.skeleton]:animate-none"
            >
              <div className="skeleton h-6 w-1/3" />
              <div className="skeleton h-12 w-4/5" />
              <div className="skeleton aspect-3/2 w-full rounded-3xl" />
            </div>
          }
        >
          <Suspense fallback={null}>
            <Content {...props} />
          </Suspense>
        </StorefrontLoading>
      </HomeMotion>
    </main>
  );
}
