'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import { isHomeSelection } from '@/lib/home-products';

export async function saveHomeProducts(ids: unknown) {
  return saveSelection(ids, 'homeProductIds');
}

export async function saveBestSellers(ids: unknown) {
  return saveSelection(ids, 'bestSellerIds');
}

async function saveSelection(
  ids: unknown,
  field: 'homeProductIds' | 'bestSellerIds',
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
      update: { [field]: ids },
      create: { id: 'site', [field]: ids },
      select: { id: true },
    });
  } catch {
    return 'error';
  }
  revalidatePath('/[locale]/(store)', 'page');
  revalidatePath(
    field === 'bestSellerIds'
      ? '/[locale]/admin/best-sellers'
      : '/[locale]/admin/home-products',
    'page',
  );
  return 'saved';
}
