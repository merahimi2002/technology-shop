'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import {
  isHomeSelection,
  validShowcase,
  showcaseFields,
  type ShowcaseSlot,
} from '@/lib/home-products';

export async function saveHomeProducts(ids: unknown) {
  return saveSelection(ids, 'homeProductIds');
}

export async function saveBestSellers(ids: unknown) {
  return saveSelection(ids, 'bestSellerIds');
}

export async function saveShowcaseDraft(slots: ShowcaseSlot[]) {
  return writeShowcase(slots, false);
}
export async function publishShowcase(slots: ShowcaseSlot[]) {
  return writeShowcase(slots, true);
}
async function writeShowcase(
  slots: ShowcaseSlot[],
  publish: boolean,
): Promise<'saved' | 'error' | 'invalid'> {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  if (!validShowcase(slots)) return 'invalid';
  try {
    const db = getDb();
    for (const slot of slots) {
      const { category, ids } = slot;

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
    const data = publish
      ? { ...showcaseFields(slots), showcaseDraft: [] }
      : {
          showcaseDraft: slots.map(({ category, ids, limit }) => ({
            category,
            ids,
            limit,
          })),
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
  if (publish) revalidatePath('/[locale]/(store)', 'page');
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
