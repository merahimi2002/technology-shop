import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';
import { Title } from '@/components/title';
import { BestSellers } from '@/components/store/best-sellers';
import { bestSellerSelection } from '@/lib/home-products';
import { requireAdminUser } from '@/lib/auth/admin-session';

export const metadata = { robots: { index: false, follow: false } };

async function Preview({
  params,
  searchParams,
}: PageProps<'/[locale]/best-sellers-preview'>) {
  const { locale } = await params;
  if (locale !== 'fa' && locale !== 'en') notFound();
  await requireAdminUser(locale, '/best-sellers');
  const { selection } = await searchParams;
  if (typeof selection !== 'string' || selection.length > 12288) notFound();
  let ids: unknown;
  try {
    ids = JSON.parse(selection);
  } catch {
    notFound();
  }
  const preview = bestSellerSelection(ids);
  if (!preview) notFound();
  const messages = locale === 'fa' ? fa : en;
  return (
    <main id="main-content" className="flex-1 pt-12">
      <header className="mx-auto mb-8 flex max-w-[90rem] flex-wrap items-center gap-3 px-5 sm:px-8 lg:px-16">
        <Title as="h1">{messages.bestSellers.title}</Title>
        <span className="badge badge-soft badge-accent">
          {messages.showcase.preview}
        </span>
      </header>
      <BestSellers params={params} preview={preview} />
    </main>
  );
}

export default function Page(
  props: PageProps<'/[locale]/best-sellers-preview'>,
) {
  return (
    <Suspense
      fallback={
        <div className="skeleton mx-auto my-12 h-80 w-11/12 motion-reduce:animate-none" />
      }
    >
      <Preview {...props} />
    </Suspense>
  );
}
