'use client';
import { useSelectedLayoutSegment } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { AdminFrame } from '@/components/admin/admin-page-frame';

export default function Layout({
  children,
}: LayoutProps<'/[locale]/admin/slider-products'>) {
  const locale = useLocale();
  const t = useTranslations('sliderProducts');
  const segment = useSelectedLayoutSegment();
  if (segment === null) return children;
  return (
    <AdminFrame
      label={t('title')}
      title={t('title')}
      subtitle={t('subtitle')}
      back={{ href: '/' + locale + '/admin/slider-products', label: t('back') }}
    >
      {children}
    </AdminFrame>
  );
}
