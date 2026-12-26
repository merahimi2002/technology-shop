import { Suspense } from 'react';
import { HomeLayout } from '@/components/store/home-layout';
import { readLayout } from '@/lib/home-layout-data';
import { initialLayout } from '@/lib/home-layout';
async function Published({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  const rows = await readLayout()
    .then((r) => r.published)
    .catch(() => initialLayout);
  return <HomeLayout locale={locale} rows={rows} />;
}
export default function Home(props: PageProps<'/[locale]'>) {
  return (
    <Suspense
      fallback={
        <div className="skeleton min-h-[640px] motion-reduce:animate-none" />
      }
    >
      <Published {...props} />
    </Suspense>
  );
}
