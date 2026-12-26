import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { allowed, choices, readLayout } from '@/lib/home-layout-data';
import { Builder } from './builder';
import { initialLayout } from '@/lib/home-layout';
type Props = PageProps<'/[locale]/admin/content/home'>;
async function Editor({ params }: Props) {
  if (!(await allowed())) notFound();
  const { locale } = await params;
  const [data, options] = await Promise.all([
    readLayout().catch(() => null),
    choices(locale),
  ]);
  return (
    <Builder
      locale={locale}
      options={options}
      offline={!data}
      initial={
        data ?? {
          draft: initialLayout,
          published: initialLayout,
          previous: null,
          version: 0,
        }
      }
    />
  );
}
export default function Page(props: Props) {
  return (
    <Suspense fallback={<div className="skeleton h-96" />}>
      <Editor {...props} />
    </Suspense>
  );
}
