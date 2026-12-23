'use client';
import { useSelectedLayoutSegment } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { AdminFrame } from '@/components/admin/admin-page-frame';

export default function Layout({
  children,
}: LayoutProps<'/[locale]/admin/articles'>) {
  const locale = useLocale();
  const t = useTranslations('articles');
  const slot = useSelectedLayoutSegment();
  if (slot === null) return children;
  return (
    <AdminFrame
      label={t('title')}
      title={t('title')}
      subtitle={t('adminSubtitle')}
      back={
        slot !== null
          ? { href: '/' + locale + '/admin/articles', label: t('back') }
          : undefined
      }
    >
      {children}
    </AdminFrame>
  );
}
