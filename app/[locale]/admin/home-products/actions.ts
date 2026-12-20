'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import { isHomeSelection } from '@/lib/home-products';

export async function saveHomeProducts(
  ids: unknown,
): Promise<'saved' | 'invalid' | 'error'> {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  if (!isHomeSelection(ids)) return 'invalid';
  try {
    const db = getDb();
    if (
      ids.length &&
      (await db.product.count({
        where: { id: { in: ids }, status: 'ACTIVE' },
      })) !== ids.length
    )
      return 'invalid';
    await db.siteSettings.upsert({
      where: { id: 'site' },
      update: { homeProductIds: ids },
      create: { id: 'site', homeProductIds: ids },
      select: { id: true },
    });
  } catch {
    return 'error';
  }
  revalidatePath('/[locale]/(store)', 'page');
  revalidatePath('/[locale]/admin/home-products', 'page');
  return 'saved';
}
