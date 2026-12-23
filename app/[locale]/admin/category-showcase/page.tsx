import { HomeProductSelection } from '@/components/admin/home-product-selection';
export default async function Page({
  params,
}: PageProps<'/[locale]/admin/category-showcase'>) {
  const { locale } = await params;
  return <HomeProductSelection locale={locale} section="/category-showcase" />;
}
