import 'server-only';
import { createHash } from 'node:crypto';
import { cache } from 'react';
import { connection } from 'next/server';
import type { Category } from '@/generated/prisma/client';
import {
  homepageCategories,
  type CategorySelection,
} from '@/lib/home-products';
import { getDb } from '@/lib/db';

export function categoryImageUrl(id: string, imagePath: string | null) {
  return imagePath
    ? `/api/categories/${encodeURIComponent(id)}/image?v=${createHash('sha256').update(imagePath).digest('hex')}`
    : null;
}

export const getStoreCategories = cache(async (locale: string) => {
  await connection();
  let categories: Pick<
    Category,
    'id' | 'slug' | 'nameFa' | 'nameEn' | 'imagePath'
  >[];
  try {
    categories = await getDb().category.findMany({
      orderBy: [
        { [locale === 'fa' ? 'nameFa' : 'nameEn']: 'asc' },
        { id: 'asc' },
      ],
      select: {
        id: true,
        slug: true,
        nameFa: true,
        nameEn: true,
        imagePath: true,
      },
    });
  } catch {
    return null;
  }
  return categories.map(({ id, slug, nameFa, nameEn, imagePath }) => ({
    id,
    href: `/${locale}/categories/${encodeURIComponent(slug)}`,
    name: locale === 'fa' ? nameFa : nameEn,
    image: categoryImageUrl(id, imagePath),
  }));
});

export async function getHomeCategories(
  locale: string,
  preview?: CategorySelection,
) {
  const categories = await getStoreCategories(locale);
  if (!categories?.length) return categories;
  if (preview)
    return homepageCategories(categories, preview.ids, preview.count);
  try {
    const settings = await getDb().siteSettings.findUnique({
      where: { id: 'site' },
      select: { homeCategoryIds: true, homeCategoryCount: true },
    });
    return homepageCategories(
      categories,
      settings?.homeCategoryIds ?? [],
      settings?.homeCategoryCount,
    );
  } catch {
    return categories;
  }
}
