import 'server-only';
import { connection } from 'next/server';
import { getDb } from './db';
import { initialLayout, layoutSchema, type Choices } from './home-layout';
import { getCurrentUser } from './auth/session';
import { canAccessAdmin } from './auth/admin-access';
export async function allowed() {
  const user = await getCurrentUser();
  return !!user && canAccessAdmin(user.role);
}
export async function readLayout() {
  await connection();
  const row = await getDb().homepageLayout.findUnique({
    where: { id: 'home' },
  });
  return row
    ? {
        version: row.version,
        draft: layoutSchema.parse(row.draft),
        published: layoutSchema.parse(row.published),
        previous: row.previous ? layoutSchema.parse(row.previous) : null,
      }
    : {
        version: 0,
        draft: initialLayout,
        published: initialLayout,
        previous: null,
      };
}
export async function choices(locale: string): Promise<Choices> {
  const db = getDb();
  const select = { id: true, nameFa: true, nameEn: true };
  const [products, categories, articles, sliders] = await Promise.all([
    db.product.findMany({
      where: { status: 'ACTIVE' },
      select,
      orderBy: { createdAt: 'desc' },
    }),
    db.category.findMany({ select }),

    db.publishedArticle.findMany({
      select: { slot: true, titleFa: true, titleEn: true },
    }),
    db.slider.findMany({
      select: {
        id: true,
        nameFa: true,
        nameEn: true,
        _count: { select: { published: true } },
      },
      orderBy: { id: 'asc' },
    }),
  ]);
  const named = ({ id, nameFa, nameEn }: (typeof products)[number]) => ({
    id,
    label: locale === 'fa' ? nameFa : nameEn,
  });
  const latest = products.map(named),
    cats = categories.map(named);
  return {
    latest,
    best: latest,
    categories: cats,
    showcase: cats,
    sliders: sliders.map((s) => ({
      ...named(s),
      count: s._count.published,
      available: s.id === 'home' || s._count.published > 0,
    })),
    slider: [],
    readings: articles.map((a) => ({
      id: String(a.slot),
      label: locale === 'fa' ? a.titleFa : a.titleEn,
    })),
  };
}
