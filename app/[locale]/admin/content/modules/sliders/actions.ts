'use server';
import { getDb } from '@/lib/db';
import { allowed } from '@/lib/home-layout-data';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
export async function createSlider(form: FormData) {
  if (!(await allowed())) return null;
  const name = z.string().trim().min(1).max(80);
  const input = z
    .object({ nameFa: name, nameEn: name })
    .safeParse(Object.fromEntries(form));
  if (!input.success) return null;
  try {
    const row = await getDb().slider.create({
      data: input.data,
      select: { id: true },
    });
    revalidatePath('/[locale]/admin/content/modules/sliders', 'page');
    revalidatePath('/[locale]/admin/content/home', 'page');
    return row.id;
  } catch {
    return null;
  }
}
