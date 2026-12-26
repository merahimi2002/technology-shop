import 'server-only';
import { connection } from 'next/server';
import { getDb } from '@/lib/db';
export const homeArticleCount = 3;
export const archivePageSize = 12;
export async function listArticles({
  take,
  skip,
}: { take?: number; skip?: number } = {}) {
  await connection();
  return getDb().publishedArticle.findMany({
    orderBy: { slot: 'asc' },
    take,
    skip,
  });
}

export async function archivePage(requested: string | string[] | undefined) {
  await connection();
  const total = await getDb().publishedArticle.count();
  const pageCount = Math.max(1, Math.ceil(total / archivePageSize));
  const page =
    typeof requested === 'string' && /^\d+$/.test(requested)
      ? Math.max(1, Math.min(Number(requested), pageCount))
      : 1;
  const rows = await listArticles({
    take: archivePageSize,
    skip: (page - 1) * archivePageSize,
  });
  return { rows, page, pageCount, total };
}

export async function listReadings(
  preview?: string[],
  publishedIds?: string[],
) {
  await connection();
  const db = getDb();
  const ids =
    (preview ?? publishedIds)?.map(Number) ??
    (
      await db.siteSettings.findUnique({
        where: { id: 'site' },
        select: { readingIds: true },
      })
    )?.readingIds ??
    [];
  if (!ids.length) return listArticles({ take: homeArticleCount });
  const where = { slot: { in: ids } };
  const rows = preview
    ? await db.homeArticle.findMany({ where })
    : await db.publishedArticle.findMany({ where });
  const bySlot = new Map(rows.map((row) => [row.slot, row]));
  return ids.flatMap((slot) => bySlot.get(slot) ?? []);
}
