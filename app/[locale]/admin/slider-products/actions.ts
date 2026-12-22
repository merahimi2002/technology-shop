'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import { slideInput } from '@/lib/home-slide';
import {
  encodeCategoryImage,
  uploadCategoryImage,
  removeCategoryImage,
} from '@/lib/category-image';

function refresh() {
  revalidatePath('/[locale]/(store)', 'page');
  revalidatePath('/[locale]/admin/slider-products', 'page');
}

export async function saveSlide(id: string | null, form: FormData) {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  const parsed = slideInput.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return parsed.error.issues[0]?.path[0] === 'href' ? 'linkError' : 'invalid';
  let uploaded: string | undefined;
  let previous: string | undefined;
  try {
    const db = getDb().homeSlide;
    const old = id ? await db.findUnique({ where: { id } }) : null;
    if (id && !old) return 'error';
    previous = old?.imagePath;
    const file = form.get('image');
    if (file instanceof File && file.size)
      uploaded = await uploadCategoryImage(await encodeCategoryImage(file));
    const imagePath = uploaded ?? previous;
    if (!imagePath) return 'photoRequired';
    const data = { ...parsed.data, imagePath };
    if (old)
      await db.update({
        where: { id: old.id, updatedAt: old.updatedAt },
        data,
      });
    else await db.create({ data });
  } catch {
    if (uploaded) await removeCategoryImage(uploaded);
    return 'error';
  }
  if (uploaded && previous) await removeCategoryImage(previous);
  refresh();
  return 'saved';
}

export async function deleteSlide(id: string) {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role) || typeof id !== 'string')
    return 'error';
  try {
    const slide = await getDb().homeSlide.delete({ where: { id } });
    await removeCategoryImage(slide.imagePath);
  } catch {
    return 'error';
  }
  refresh();
  return 'deleted';
}
