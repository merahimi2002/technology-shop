import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { SliderLibrary } from './library';
export default async function Page({
  params,
}: PageProps<'/[locale]/admin/content/modules/sliders'>) {
  const { locale } = await params;
  await requireAdminUser(locale, '/content/modules/sliders');
  const sliders = await getDb().slider.findMany({
    select: {
      id: true,
      nameFa: true,
      nameEn: true,
      sliderDirty: true,
      sliderDraft: true,
      published: {
        select: { id: true, updatedAt: true },
        orderBy: { position: 'asc' },
        take: 6,
      },
      slides: {
        select: { id: true, updatedAt: true },
        orderBy: { position: 'asc' },
        take: 6,
      },
      _count: { select: { slides: true } },
    },
    orderBy: { id: 'asc' },
  });
  return (
    <SliderLibrary
      rows={sliders.map((s) => ({
        id: s.id,
        name: locale === 'fa' ? s.nameFa : s.nameEn,
        total: s.published.length || s._count.slides,
        images: (s.published.length ? s.published : s.slides).map(
          (item) =>
            '/api/slides/' +
            item.id +
            '/image?v=' +
            item.updatedAt.getTime() +
            (s.published.length ? '' : '&draft=1'),
        ),
        draft:
          s.sliderDirty ||
          !!(
            s.sliderDraft &&
            typeof s.sliderDraft === 'object' &&
            'ids' in s.sliderDraft
          ),
      }))}
    />
  );
}
