'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import { isHomeSelection, SHOWCASE_LIMIT } from '@/lib/home-products';

export async function saveHomeProducts(ids: unknown) {
  return saveSelection(ids, 'homeProductIds');
}

export async function saveBestSellers(ids: unknown) {
  return saveSelection(ids, 'bestSellerIds');
}

export async function saveShowcase(
  ids: unknown,
  categoryId: string,
  second?: { category: string; ids: string[] },
) {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  const slots = [{ category: categoryId, ids }];
  if (second !== undefined) {
    if (!second || second.category === categoryId) return 'invalid';
    slots.push(second);
  }
  try {
    const db = getDb();
    for (const slot of slots) {
      const { category, ids } = slot;
      if (
        typeof category !== 'string' ||
        !category.trim() ||
        category.length > 128 ||
        !isHomeSelection(ids) ||
        ids.length > SHOWCASE_LIMIT
      )
        return 'invalid';
      if (
        !(await db.category.findUnique({
          where: { id: category, products: { some: { status: 'ACTIVE' } } },
          select: { id: true },
        }))
      )
        return 'invalid';
      if (
        ids.length &&
        (await db.product.count({
          where: { id: { in: ids }, categoryId: category, status: 'ACTIVE' },
        })) !== ids.length
      )
        return 'invalid';
    }
    if (!isHomeSelection(ids)) return 'invalid';
    const data = {
      showcaseCategoryId: categoryId,
      showcaseProductIds: ids,
      secondShowcaseCategoryId: second?.category ?? null,
      secondShowcaseProductIds: second?.ids ?? [],
    };
    await db.siteSettings.upsert({
      where: { id: 'site' },
      update: data,
      create: { id: 'site', ...data },
      select: { id: true },
    });
  } catch {
    return 'error';
  }
  revalidatePath('/[locale]/(store)', 'page');
  revalidatePath('/[locale]/admin/category-showcase', 'page');
  return 'saved';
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
    const data = {
      [field]: ids,
    };
    await db.siteSettings.upsert({
      where: { id: 'site' },
      update: data,
      create: { id: 'site', ...data },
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
