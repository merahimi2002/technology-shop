import { AdminFrame } from '@/components/admin/admin-page-frame';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';

export default async function Layout({
  children,
  params,
}: LayoutProps<'/[locale]/admin/slider-products'>) {
  const { locale } = await params;
  const messages = locale === 'fa' ? fa : en;
  const title = messages.sliderProducts.title;
  return (
    <AdminFrame
      label={title}
      title={title}
      subtitle={messages.sliderProducts.subtitle}
    >
      {children}
    </AdminFrame>
  );
}
