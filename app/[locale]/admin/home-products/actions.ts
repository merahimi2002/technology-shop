'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import {
  latestSelection,
  bestSellerSelection,
  validShowcase,
  showcaseFields,
  type ShowcaseSlot,
} from '@/lib/home-products';

export async function saveLatestProductsDraft(ids: unknown) {
  return saveSelection(ids, 'homeProductDraft');
}

export async function publishLatestProducts(ids: unknown) {
  return saveSelection(ids, 'homeProductIds');
}

export async function saveBestSellersDraft(ids: unknown) {
  return saveSelection(ids, 'bestSellerDraft');
}

export async function publishBestSellers(ids: unknown) {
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
  input: unknown,
  field:
    'homeProductIds' | 'homeProductDraft' | 'bestSellerIds' | 'bestSellerDraft',
): Promise<'saved' | 'invalid' | 'error'> {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  const latest = field === 'homeProductIds' || field === 'homeProductDraft';
  const best = latest ? null : bestSellerSelection(input);
  const carousel = latest ? latestSelection(input) : null;
  const ids = carousel?.ids ?? best?.ids;
  if (!ids) return 'invalid';
  try {
    const db = getDb();

    if (
      ids.length &&
      (await db.product.count({
        where: { id: { in: ids }, status: 'ACTIVE' },
      })) !== ids.length
    )
      return 'invalid';
    if (
      best?.layout === 2 &&
      !ids.length &&
      (await db.product.count({ where: { status: 'ACTIVE' } })) < 10
    )
      return 'invalid';
    const data =
      field === 'bestSellerIds'
        ? {
            bestSellerIds: ids,
            bestSellerDraft: {},
            bestSellerLayout: best?.layout,
          }
        : field === 'bestSellerDraft'
          ? { bestSellerDraft: best! }
          : field === 'homeProductDraft'
            ? { homeProductDraft: carousel! }
            : {
                homeProductIds: ids,
                homeProductCount: carousel!.count,
                homeProductDraft: {},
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
  if (field === 'bestSellerIds' || field === 'homeProductIds')
    revalidatePath('/[locale]/(store)', 'page');
  revalidatePath(
    !latest ? '/[locale]/admin/best-sellers' : '/[locale]/admin/home-products',
    'page',
  );
  return 'saved';
}
