import { MAX_PRODUCT_RECOMMENDATIONS } from '@/lib/admin/product-input';
import { notFound } from 'next/navigation';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { AdminProductEditor } from '@/components/admin/admin-product-editor';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/products/[id]'>) {
  const { locale, id } = await params;
  await requireAdminUser(locale, `/products/${id}`);
  const db = getDb();
  const [product, categories, recommendationOptions] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: {
        variants: { orderBy: { createdAt: 'asc' } },
        images: { orderBy: { position: 'asc' }, select: { path: true } },
        recommendations: {
          orderBy: { position: 'asc' },
          select: { recommendedProductId: true },
        },
      },
    }),
    db.category.findMany({
      orderBy: { slug: 'asc' },
      select: {
        id: true,
        nameFa: true,
        nameEn: true,
        products: {
          where: {
            id: { not: id },
            status: 'ACTIVE',
            variants: { some: { isActive: true, stock: { gt: 0 } } },
          },
          orderBy: [{ createdAt: 'desc' }, { slug: 'asc' }],
          take: MAX_PRODUCT_RECOMMENDATIONS,
          select: { id: true },
        },
      },
    }),
    db.product.findMany({
      where: { id: { not: id } },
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
  if (!product) notFound();
  return (
    <AdminProductEditor
      key={product.updatedAt.toISOString()}
      categories={categories}
      imagePaths={product.images.map((image) => image.path)}
      recommendationOptions={recommendationOptions}
      product={{
        ...product,
        rating: product.rating?.toNumber() ?? null,
        recommendationIds: product.useManualRecommendations
          ? product.recommendations.map(
              ({ recommendedProductId }) => recommendedProductId,
            )
          : null,
        updatedAt: product.updatedAt.toISOString(),
        variants: product.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          nameFa: v.nameFa,
          nameEn: v.nameEn,
          colorFa: v.colorFa,
          colorEn: v.colorEn,
          colorHex: v.colorHex,
          imageIndexes: [v.coverImagePath, ...v.alternateImagePaths]
            .map((path) =>
              product.images.findIndex((image) => image.path === path),
            )
            .filter((index) => index >= 0),
          price: v.price.toString(),
          originalPrice: v.originalPrice?.toString() ?? null,
          stock: v.stock,
          isActive: v.isActive,
        })),
      }}
    />
  );
}
