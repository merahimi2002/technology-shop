'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import { articleInput, newArticleInput } from '@/lib/articles';
import {
  encodeCategoryImage,
  uploadCategoryImage,
  removeCategoryImage,
} from '@/lib/category-image';

export async function saveArticle(form: FormData) {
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
    const result = await articles.updateMany({
      where: { slot, revision },
      data: {
        ...fields,
        revision: { increment: 1 },
        imagePath: uploaded ?? previous,
      },
    });
    if (!result.count) {
      if (uploaded) await removeCategoryImage(uploaded);
      return 'stale';
    }
  } catch {
    if (uploaded) await removeCategoryImage(uploaded);
    return 'error';
  }
  if (uploaded && previous) await removeCategoryImage(previous);
  refreshArticles();
  return 'saved';
}
function refreshArticles() {
  revalidatePath('/[locale]/(store)/articles', 'page');
  revalidatePath('/[locale]/(store)', 'page');
  revalidatePath('/[locale]/(store)/articles/[slot]', 'page');
  revalidatePath('/[locale]/admin/articles', 'layout');
}

export async function createArticle(form: FormData) {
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
    created = await getDb().homeArticle.create({
      data: { ...parsed.data, imagePath: uploaded },
      select: { slot: true },
    });
  } catch {
    if (uploaded) await removeCategoryImage(uploaded);
    return 'error';
  }
  refreshArticles();
  return created.slot;
}
