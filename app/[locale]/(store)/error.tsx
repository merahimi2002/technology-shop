'use client';

import { useTranslations } from 'next-intl';
import { Title } from '@/components/title';

export default function StoreError({ retry }: { retry: () => void }) {
  const t = useTranslations('storeError');

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-[calc(100%_-_40px)] flex-1 py-8 text-start outline-none lg:w-[calc(100%_-_64px)]"
    >
      <Title as="h1">{t('title')}</Title>
      <p className="mt-4" role="alert">
        {t('description')}
      </p>
      <button type="button" className="btn btn-primary mt-5" onClick={retry}>
        {t('retry')}
      </button>
    </main>
  );
}
