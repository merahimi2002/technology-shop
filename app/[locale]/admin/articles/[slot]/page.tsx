import { notFound } from 'next/navigation';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { coverUrl, validArticleSlot } from '@/lib/articles';
import { ArticleDetailEditor } from '@/components/admin/article-detail-editor';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/articles/[slot]'>) {
  const { locale, slot } = await params;
  if (slot !== 'new' && !validArticleSlot(slot)) notFound();
  await requireAdminUser(locale, '/articles/' + slot);
  if (slot === 'new')
    return (
      <ArticleDetailEditor
        article={{
          slot: 0,
          revision: 0,
          image: '',
          titleFa: '',
          titleEn: '',
          summaryFa: '',
          summaryEn: '',
          bodyFa: '',
          bodyEn: '',
        }}
      />
    );
  const row = await getDb().homeArticle.findUnique({
    where: { slot: Number(slot) },
  });
  if (!row) notFound();
  const { revision, titleFa, titleEn, summaryFa, summaryEn, bodyFa, bodyEn } =
    row;
  return (
    <ArticleDetailEditor
      key={slot + ':' + revision}
      article={{
        slot: row.slot,
        revision,
        titleFa,
        titleEn,
        summaryFa,
        summaryEn,
        bodyFa,
        bodyEn,
        image: coverUrl(row),
      }}
    />
  );
}
