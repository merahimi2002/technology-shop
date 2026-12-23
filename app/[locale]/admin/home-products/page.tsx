import { HomeProductSelection } from '@/components/admin/home-product-selection';
export default async function Page({
  params,
}: PageProps<'/[locale]/admin/home-products'>) {
  const { locale } = await params;
  return <HomeProductSelection locale={locale} section="/home-products" />;
}
