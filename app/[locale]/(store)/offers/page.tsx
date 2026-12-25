import productEntry from '@/components/store/product-entry.module.css';
import { Suspense } from 'react';
import { Title } from '@/components/title';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';

async function OffersContent({ params }: PageProps<'/[locale]/offers'>) {
  const { locale } = await params;
  const { specialOffers, offersEmpty } = (locale === 'fa' ? fa : en).navigation;

  return (
    <>
      <Title as="h1" className="mb-6">
        {specialOffers}
      </Title>
      <p
        className={`${productEntry.enter} rounded-box border border-base-300 bg-base-100 p-5`}
      >
        {offersEmpty}
      </p>
    </>
  );
}

export default function OffersPage(props: PageProps<'/[locale]/offers'>) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-[calc(100%_-_40px)] flex-1 py-6 outline-none lg:w-[calc(100%_-_64px)] lg:py-8"
    >
      <Suspense>
        <OffersContent {...props} />
      </Suspense>
    </main>
  );
}
