import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';
import { ProductHero } from '@/components/store/product-hero';
import { editableSlides } from '@/lib/home-slides';
import { localizedSlide } from '@/lib/home-slide';
import { orderedItems } from '@/lib/home-products';
import '@/styles/hero.css';
import { Title } from '@/components/title';
import { isSliderSelection } from '@/lib/home-products';
import { requireAdminUser } from '@/lib/auth/admin-session';

export const metadata = { robots: { index: false, follow: false } };

async function Preview({
  params,
  searchParams,
}: PageProps<'/[locale]/slider-preview'>) {
  const { locale } = await params;
  if (locale !== 'fa' && locale !== 'en') notFound();
  await requireAdminUser(locale, '/slider-products');
  const { selection } = await searchParams;
  if (typeof selection !== 'string' || selection.length > 12288) notFound();
  let input: unknown;
  try {
    input = JSON.parse(selection);
  } catch {
    notFound();
  }
  if (!isSliderSelection(input)) notFound();
  const rows = await editableSlides();
  if (input.ids.some((id) => !rows.some((row) => row.id === id))) notFound();
  const slides = orderedItems(rows, input.ids).map((row) =>
    localizedSlide(row, locale, true),
  );
  const messages = locale === 'fa' ? fa : en;
  return (
    <main id="main-content" className="flex-1 pt-12">
      <header className="mx-auto mb-8 flex max-w-[90rem] flex-wrap items-center gap-3 px-5 sm:px-8 lg:px-16">
        <Title as="h1">{messages.sliderProducts.title}</Title>
        <span className="badge badge-soft badge-accent">
          {messages.showcase.preview}
        </span>
      </header>
      <ProductHero slides={slides} />
    </main>
  );
}

export default function Page(props: PageProps<'/[locale]/slider-preview'>) {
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
