'use server';
import { allowed, readLayout } from '@/lib/home-layout-data';
import { layoutSchema, initialLayout } from '@/lib/home-layout';
import { getDb } from '@/lib/db';
import { revalidatePath } from 'next/cache';
export async function saveLayout(
  input: unknown,
  version: number,
  publish: boolean,
) {
  if (!(await allowed()) || typeof publish !== 'boolean') return null;
  const parsed = layoutSchema.safeParse(input);
  if (!parsed.success || (publish && !parsed.data.some((m) => m.visible)))
    return null;
  const draft = parsed.data;
  try {
    const sliderIds = [
      ...new Set(
        draft
          .filter(
            (m) => m.kind === 'slider' && m.sliderId && m.sliderId !== 'home',
          )
          .map((m) => m.sliderId!),
      ),
    ];
    if (
      sliderIds.length &&
      (await getDb().slider.count({
        where: { id: { in: sliderIds }, published: { some: {} } },
      })) !== sliderIds.length
    )
      return null;
    const table = getDb().homepageLayout;
    const current = await readLayout();
    if (current.version !== version) return null;
    const previous = publish ? current.published : current.previous;
    const published = publish ? draft : current.published;
    const data = {
      version: version + 1,
      draft,
      published,
      ...(previous ? { previous } : {}),
    };
    if (version === 0)
      await table.create({
        data: { ...data, published: publish ? draft : initialLayout },
      });
    else await table.update({ where: { id: 'home', version }, data });
    if (publish) revalidatePath('/[locale]', 'page');
    return { ...data, previous };
  } catch {
    return null;
  }
}
