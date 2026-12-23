import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { coverUrl } from '@/lib/articles';
import { ArticleCards } from '@/components/admin/article-cards';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/articles'>) {
  const { locale } = await params;
  await requireAdminUser(locale, '/articles');
  const rows = await getDb().homeArticle.findMany({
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
  });
  return (
    <ArticleCards
      cards={rows.map((row) => ({
        slot: row.slot,
        title: locale === 'fa' ? row.titleFa : row.titleEn,
        summary: locale === 'fa' ? row.summaryFa : row.summaryEn,
        image: coverUrl(row),
      }))}
    />
  );
}
