import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';
import { Title } from '@/components/title';
import { ShowcaseSections } from '@/components/store/category-showcase';
import { validShowcase } from '@/lib/home-products';
import { requireAdminUser } from '@/lib/auth/admin-session';

export const metadata = { robots: { index: false, follow: false } };

async function Preview({
  params,
  searchParams,
}: PageProps<'/[locale]/showcase-preview'>) {
  const { locale } = await params;
  if (locale !== 'fa' && locale !== 'en') notFound();
  await requireAdminUser(locale, '/category-showcase');
  const { selection } = await searchParams;
  if (typeof selection !== 'string' || selection.length > 4096) notFound();
  let slots: unknown;
  try {
    slots = JSON.parse(selection);
  } catch {
    notFound();
  }
  if (!validShowcase(slots)) notFound();
  const messages = (locale === 'fa' ? fa : en).showcase;
  return (
    <main id="main-content" className="flex-1 pt-12">
      <header className="mx-auto mb-8 flex max-w-[90rem] flex-wrap items-center gap-3 px-5 sm:px-8 lg:px-16">
        <Title as="h1">{messages.title}</Title>
        <span className="badge badge-soft badge-accent">
          {messages.preview}
        </span>
      </header>
      <ShowcaseSections locale={locale} preview={slots} />
    </main>
  );
}

export default function Page(props: PageProps<'/[locale]/showcase-preview'>) {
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
