import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { CarouselEditor } from '@/components/admin/showcase-editor';
import { orderedItems, isCategorySelection } from '@/lib/home-products';
import { categoryImageUrl } from '@/lib/store-navigation';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/home-categories'>) {
  const { locale } = await params;
  await requireAdminUser(locale, '/home-categories');
  const db = getDb();
  const [settings, categories] = await Promise.all([
    db.siteSettings.findUnique({
      where: { id: 'site' },
      select: {
        homeCategoryIds: true,
        homeCategoryCount: true,
        homeCategoryDraft: true,
      },
    }),
    db.category.findMany({
      orderBy: [
        { [locale === 'fa' ? 'nameFa' : 'nameEn']: 'asc' },
        { id: 'asc' },
      ],
      select: { id: true, nameFa: true, nameEn: true, imagePath: true },
    }),
  ]);
  const options = categories.map(({ imagePath, ...item }) => ({
    ...item,
    image: categoryImageUrl(item.id, imagePath),
  }));
  const draft = isCategorySelection(settings?.homeCategoryDraft)
    ? settings.homeCategoryDraft
    : null;
  const initialIds = orderedItems(
    options,
    draft?.ids ?? settings?.homeCategoryIds ?? [],
  ).map((item) => item.id);
  return (
    <CarouselEditor
      namespace="homeCategories"
      initialCount={draft?.count ?? settings?.homeCategoryCount ?? 0}
      hasDraft={!!draft}
      products={options}
      initial={initialIds}
    />
  );
}
