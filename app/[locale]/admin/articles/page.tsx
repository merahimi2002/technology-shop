import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { coverUrl, readingSelection } from '@/lib/articles';
import { SliderEditor } from '@/components/admin/showcase-editor';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/articles'>) {
  const { locale } = await params;
  await requireAdminUser(locale, '/articles');
  const db = getDb();
  const [settings, rows] = await Promise.all([
    db.siteSettings.findUnique({
      where: { id: 'site' },
      select: { readingIds: true, readingsDraft: true },
    }),
    db.homeArticle.findMany({
      orderBy: { slot: 'asc' },
      select: {
        slot: true,
        revision: true,
        imagePath: true,
        titleFa: true,
        titleEn: true,
        summaryFa: true,
        summaryEn: true,
      },
    }),
  ]);
  const draft = readingSelection(settings?.readingsDraft, true);
  const ids =
    draft?.ids ??
    (settings?.readingIds.length
      ? settings.readingIds.map(String)
      : rows.slice(0, 3).map((row) => String(row.slot)));
  const initial = ids.map((id) =>
    rows.some((row) => String(row.slot) === id) ? id : '',
  );
  return (
    <SliderEditor
      readings
      initial={initial}
      hasDraft={!!draft}
      key={rows.map((r) => r.slot + '-' + r.revision).join(',')}
      cards={rows.map((row) => ({
        id: String(row.slot),
        position: row.slot,
        title: locale === 'fa' ? row.titleFa : row.titleEn,
        summary: locale === 'fa' ? row.summaryFa : row.summaryEn,
        image: coverUrl(row, true),
      }))}
    />
  );
}
