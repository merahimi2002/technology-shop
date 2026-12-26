'use server';
import { allowed } from '@/lib/home-layout-data';
import { layoutSchema } from '@/lib/home-layout';
import { HomeLayout } from '@/components/store/home-layout';
export async function renderLayout(input: unknown, locale: string) {
  if (!(await allowed())) throw Error('Forbidden');
  return (
    <HomeLayout
      rows={layoutSchema.parse(input)}
      locale={locale === 'fa' ? 'fa' : 'en'}
    />
  );
}
