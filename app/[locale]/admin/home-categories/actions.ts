'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import { isCategorySelection } from '@/lib/home-products';

export async function saveHomeCategoriesDraft(selection: unknown) {
  return writeCategories(selection, false);
}
export async function publishHomeCategories(selection: unknown) {
  return writeCategories(selection, true);
}
async function writeCategories(
  selection: unknown,
  publish: boolean,
): Promise<'saved' | 'invalid' | 'error'> {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  if (!isCategorySelection(selection)) return 'invalid';
  const { ids, count } = selection;
  try {
    const db = getDb();
    if (
      ids.length &&
      (await db.category.count({
        where: { id: { in: ids } },
      })) !== ids.length
    )
      return 'invalid';
    const data = publish
      ? {
          homeCategoryIds: ids,
          homeCategoryCount: count,
          homeCategoryDraft: {},
        }
      : { homeCategoryDraft: { ids, count } };
    await db.siteSettings.upsert({
      where: { id: 'site' },
      update: data,
      create: { id: 'site', ...data },
      select: { id: true },
    });
  } catch {
    return 'error';
  }
  if (publish) revalidatePath('/[locale]/(store)', 'page');
  revalidatePath('/[locale]/admin/home-categories', 'page');
  return 'saved';
}
