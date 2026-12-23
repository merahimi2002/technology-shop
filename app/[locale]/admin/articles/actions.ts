'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import type { Prisma, HomeArticle } from '@/generated/prisma/client';
import {
  articleInput,
  newArticleInput,
  readingContext,
  readingSelection,
} from '@/lib/articles';
import {
  encodeCategoryImage,
  uploadCategoryImage,
  removeCategoryImage,
} from '@/lib/category-image';

async function removeUnusedCover(path: string) {
  try {
    const db = getDb();
    if (
      !(await db.homeArticle.count({ where: { imagePath: path } })) &&
      !(await db.publishedArticle.count({ where: { imagePath: path } }))
    )
      await removeCategoryImage(path);
  } catch {
    /* Retain covers if references cannot be verified. */
  }
}
async function publishRow(tx: Prisma.TransactionClient, row: HomeArticle) {
  const { slot, ...fields } = row;
  const old = await tx.publishedArticle.findUnique({
    where: { slot },
    select: { imagePath: true },
  });
  await tx.publishedArticle.upsert({
    where: { slot },
    create: row,
    update: fields,
  });
  return old?.imagePath !== row.imagePath ? old?.imagePath : null;
}
async function setDraft(tx: Prisma.TransactionClient, ids: string[]) {
  const data = { readingsDraft: { ids, count: ids.length } };
  await tx.siteSettings.upsert({
    where: { id: 'site' },
    update: data,
    create: { id: 'site', ...data },
    select: { id: true },
  });
}
async function finishArticle(
  tx: Prisma.TransactionClient,
  row: HomeArticle,
  context: ReturnType<typeof readingContext>,
) {
  if (!context) return publishRow(tx, row);
  const { ids, index } = context;
  if (index >= 0) ids[index] = String(row.slot);
  await setDraft(tx, ids);
  return null;
}
export async function saveArticle(form: FormData, slots?: string) {
  const context = readingContext(slots);
  if (slots !== undefined && !context) return 'invalid';
  let oldPublic: string | null | undefined;
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  const parsed = articleInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return 'invalid';
  const { slot, revision, ...fields } = parsed.data;
  let uploaded: string | undefined;
  let previous: string | null = null;
  try {
    const articles = getDb().homeArticle;
    const current = await articles.findUnique({
      where: { slot },
      select: { revision: true, imagePath: true },
    });
    if (!current || current.revision !== revision) return 'stale';
    previous = current.imagePath;
    const file = form.get('image');
    if (file !== null) {
      if (!(file instanceof File) || !file.size) return 'photoRequired';
      uploaded = await uploadCategoryImage(
        await encodeCategoryImage(file, 1440),
      );
    }
    const updated = await getDb().$transaction(async (tx) => {
      const result = await tx.homeArticle.updateMany({
        where: { slot, revision },
        data: {
          ...fields,
          revision: { increment: 1 },
          imagePath: uploaded ?? previous,
        },
      });
      if (!result.count) return false;
      oldPublic = await finishArticle(
        tx,
        {
          ...fields,
          slot,
          revision: revision + 1,
          imagePath: uploaded ?? previous,
        },
        context,
      );
      return true;
    });
    if (!updated) {
      if (uploaded) await removeCategoryImage(uploaded);
      return 'stale';
    }
  } catch {
    if (uploaded) await removeCategoryImage(uploaded);
    return 'error';
  }
  if (uploaded && previous) await removeUnusedCover(previous);
  if (oldPublic && oldPublic !== previous) await removeUnusedCover(oldPublic);
  refreshArticles();
  return 'saved';
}
function refreshArticles() {
  revalidatePath('/[locale]/(store)/articles', 'page');
  revalidatePath('/[locale]/(store)', 'page');
  revalidatePath('/[locale]/(store)/articles/[slot]', 'page');
  revalidatePath('/[locale]/admin/articles', 'layout');
}

export async function createArticle(form: FormData, slots?: string) {
  const context = readingContext(slots);
  if (slots !== undefined && !context) return 'invalid';
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  const parsed = newArticleInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return 'invalid';
  const file = form.get('image');
  if (!(file instanceof File) || !file.size) return 'photoRequired';
  let uploaded: string | undefined;
  let created;
  try {
    uploaded = await uploadCategoryImage(await encodeCategoryImage(file, 1440));
    const imagePath = uploaded;
    created = await getDb().$transaction(async (tx) => {
      const row = await tx.homeArticle.create({
        data: { ...parsed.data, imagePath },
      });
      await finishArticle(tx, row, context);
      return row;
    });
  } catch {
    if (uploaded) await removeCategoryImage(uploaded);
    return 'error';
  }
  refreshArticles();
  return created.slot;
}

export async function saveReadingsDraft(value: unknown) {
  return writeReadings(value, false);
}
export async function publishReadings(value: unknown) {
  return writeReadings(value, true);
}
async function writeReadings(
  value: unknown,
  publish: boolean,
): Promise<'saved' | 'invalid' | 'error'> {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  const selection = readingSelection(value, !publish);
  if (!selection) return 'invalid';
  const ids = selection.ids.filter(Boolean).map(Number);
  try {
    const result = await getDb().$transaction(
      async (tx) => {
        const rows = await tx.homeArticle.findMany({
          where: { slot: { in: ids } },
        });
        if (rows.length !== ids.length) return null;
        const stale: string[] = [];
        if (!publish) await setDraft(tx, selection.ids);
        else {
          for (const row of rows) {
            const old = await publishRow(tx, row);
            if (old) stale.push(old);
          }
          const data = { readingIds: ids, readingsDraft: {} };
          await tx.siteSettings.upsert({
            where: { id: 'site' },
            update: data,
            create: { id: 'site', ...data },
            select: { id: true },
          });
        }
        return stale;
      },
      { isolationLevel: 'Serializable' },
    );
    if (!result) return 'invalid';
    await Promise.all(result.map(removeUnusedCover));
  } catch {
    return 'error';
  }
  if (publish) refreshArticles();
  else revalidatePath('/[locale]/admin/articles', 'page');
  return 'saved';
}
