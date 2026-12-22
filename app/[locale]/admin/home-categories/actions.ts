'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import { isHomeSelection } from '@/lib/home-products';

export async function saveHomeCategories(
  ids: unknown,
): Promise<'saved' | 'invalid' | 'error'> {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  if (!isHomeSelection(ids)) return 'invalid';
  try {
    const db = getDb();
    if (
      ids.length &&
      (await db.category.count({
        where: { id: { in: ids } },
      })) !== ids.length
    )
      return 'invalid';
    await db.siteSettings.upsert({
      where: { id: 'site' },
      update: { homeCategoryIds: ids },
      create: { id: 'site', homeCategoryIds: ids },
      select: { id: true },
    });
  } catch {
    return 'error';
  }
  revalidatePath('/[locale]/(store)', 'page');
  revalidatePath('/[locale]/admin/home-categories', 'page');
  return 'saved';
}
