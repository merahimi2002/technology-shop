import { redirect } from 'next/navigation';
export default async function Page({
  params,
}: PageProps<'/[locale]/slider-preview'>) {
  const { locale } = await params;
  redirect('/' + locale + '/admin/content/modules/sliders');
}
