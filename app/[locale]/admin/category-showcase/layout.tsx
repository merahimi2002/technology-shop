import { AdminFrame } from '@/components/admin/admin-page-frame';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';

export default async function Layout({
  children,
  params,
}: LayoutProps<'/[locale]/admin/category-showcase'>) {
  const { locale } = await params;
  const messages = locale === 'fa' ? fa : en;
  const title = messages.showcase.title;
  return (
    <AdminFrame
      label={title}
      title={title}
      subtitle={messages.showcase.subtitle}
    >
      {children}
    </AdminFrame>
  );
}
