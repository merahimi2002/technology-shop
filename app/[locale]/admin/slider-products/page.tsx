import { requireAdminUser } from '@/lib/auth/admin-session';
import { listSlides } from '@/lib/home-slides';
import { SlideEditor } from '@/components/admin/slide-editor';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/slider-products'>) {
  const { locale } = await params;
  await requireAdminUser(locale, '/slider-products');
  return <SlideEditor slides={await listSlides()} />;
}
