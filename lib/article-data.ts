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
  return getDb().homeArticle.findMany({ orderBy: { slot: 'asc' }, take, skip });
}

export async function archivePage(requested: string | string[] | undefined) {
  await connection();
  const total = await getDb().homeArticle.count();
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
