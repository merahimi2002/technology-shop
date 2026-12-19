import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { AdminProductEditor } from '@/components/admin/admin-product-editor';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/products/new'>) {
  const { locale } = await params;
  await requireAdminUser(locale, '/products/new');
  const db = getDb();
  const [categories, recommendationOptions] = await Promise.all([
    db.category.findMany({ orderBy: { slug: 'asc' } }),
    db.product.findMany({
      orderBy: [{ nameEn: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        nameFa: true,
        nameEn: true,
        images: {
          orderBy: { position: 'asc' },
          take: 1,
          select: { path: true },
        },
      },
    }),
  ]);
  return (
    <AdminProductEditor
      categories={categories}
      recommendationOptions={recommendationOptions}
    />
  );
}
