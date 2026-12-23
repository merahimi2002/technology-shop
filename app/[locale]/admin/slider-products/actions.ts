'use server';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getDb } from '@/lib/db';
import {
  sliderContext,
  isSliderSelection,
  orderedItems,
} from '@/lib/home-products';
import { slideInput } from '@/lib/home-slide';
import {
  encodeCategoryImage,
  uploadCategoryImage,
  removeCategoryImage,
} from '@/lib/category-image';

function refresh() {
  revalidatePath('/[locale]/(store)/slider-preview', 'page');
  revalidatePath('/[locale]/admin/slider-products', 'page');
}

async function removeUnused(path: string) {
  try {
    const db = getDb();
    if (
      !(await db.publishedSlide.count({ where: { imagePath: path } })) &&
      !(await db.homeSlide.count({ where: { imagePath: path } }))
    )
      await removeCategoryImage(path);
  } catch {
    /* Keep the image if references cannot be verified. */
  }
}
const dirty = {
  where: { id: 'site' },
  update: { sliderDirty: true },
  create: { id: 'site', sliderDirty: true },
  select: { id: true },
};
function draftUpdate(slots: string | undefined, id: string) {
  const context = sliderContext(slots);
  if (!context) return dirty;
  const { ids, index } = context;
  // Creating a library slide with all slots filled keeps the current order.
  if (index >= 0) ids[index] = id;
  const change = { sliderDirty: true, sliderDraft: { ids, count: ids.length } };
  return { ...dirty, update: change, create: { id: 'site', ...change } };
}
export async function saveSlide(
  id: string | null,
  form: FormData,
  slots?: string,
) {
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
    await getDb().$transaction(async (tx) => {
      const saved = old
        ? await tx.homeSlide.update({
            where: { id: old.id, updatedAt: old.updatedAt },
            data,
          })
        : await tx.homeSlide.create({ data });
      await tx.siteSettings.upsert(
        slots ? draftUpdate(slots, saved.id) : dirty,
      );
    });
  } catch {
    if (uploaded) await removeCategoryImage(uploaded);
    return 'error';
  }
  if (uploaded && previous) await removeUnused(previous);
  refresh();
  return 'saved';
}

export async function deleteSlide(id: string, slots?: string) {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role) || typeof id !== 'string')
    return 'error';
  try {
    const slide = await getDb().$transaction(async (tx) => {
      const deleted = await tx.homeSlide.delete({ where: { id } });
      await tx.siteSettings.upsert(draftUpdate(slots, ''));
      return deleted;
    });
    await removeUnused(slide.imagePath);
  } catch {
    return 'error';
  }
  refresh();
  return 'deleted';
}

export async function saveSliderDraft(input: unknown) {
  return writeSlider(input, false);
}
export async function publishSlider(input: unknown) {
  return writeSlider(input, true);
}
async function writeSlider(
  input: unknown,
  publish: boolean,
): Promise<'saved' | 'invalid' | 'error'> {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'error';
  if (!isSliderSelection(input)) return 'invalid';
  const { ids, count } = input;
  try {
    const stale = await getDb().$transaction(
      async (tx) => {
        const rows = await tx.homeSlide.findMany({
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
        });
        if (ids.some((id) => !rows.some((row) => row.id === id))) return null;
        const data = publish
          ? {
              sliderSelection: { ids, count },
              sliderDraft: {},
              sliderDirty: false,
            }
          : { sliderDraft: { ids, count } };
        await tx.siteSettings.upsert({
          where: { id: 'site' },
          update: data,
          create: { id: 'site', ...data },
          select: { id: true },
        });
        if (!publish) return [];
        const previous = await tx.publishedSlide.findMany({
          select: { imagePath: true },
        });
        const selected = orderedItems(rows, ids);
        await tx.publishedSlide.deleteMany({});
        if (selected.length)
          await tx.publishedSlide.createMany({
            data: selected.map((row, i) => ({ ...row, position: i + 1 })),
          });
        return previous.filter(
          (old) => !rows.some((row) => row.imagePath === old.imagePath),
        );
      },
      { isolationLevel: 'Serializable' },
    );
    if (stale === null) return 'invalid';
    await Promise.all(stale.map((row) => removeUnused(row.imagePath)));
  } catch {
    return 'error';
  }
  if (publish) revalidatePath('/[locale]/(store)', 'page');
  refresh();
  return 'saved';
}
