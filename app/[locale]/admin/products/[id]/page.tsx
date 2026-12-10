import { notFound } from 'next/navigation';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { AdminProductEditor } from '@/components/admin/admin-product-editor';
import { ProductReviewModeration } from '@/components/admin/product-review-moderation';
import { ProductQuestions } from '@/components/store/product-questions';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';

export default async function Page({
  params,
}: PageProps<'/[locale]/admin/products/[id]'>) {
  const { locale, id } = await params;
  await requireAdminUser(locale, `/products/${id}`);
  const db = getDb();
  const [product, categories, reviews, questions, recommendationOptions] =
    await Promise.all([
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
      db.category.findMany({ orderBy: { slug: 'asc' } }),
      db.productReview.findMany({
        where: { productId: id },
        orderBy: [
          { approvedAt: { sort: 'asc', nulls: 'first' } },
          { rejectedAt: { sort: 'asc', nulls: 'first' } },
          { createdAt: 'desc' },
          { id: 'asc' },
        ],
        select: {
          id: true,
          rating: true,
          body: true,
          title: true,
          createdAt: true,
          approvedAt: true,
          rejectedAt: true,
          user: { select: { id: true, name: true, image: true } },
        },
      }),
      db.productQuestion.findMany({
        where: { productId: id },
        orderBy: [
          { approvedAt: { sort: 'asc', nulls: 'first' } },
          { rejectedAt: { sort: 'asc', nulls: 'first' } },
          { createdAt: 'desc' },
          { id: 'asc' },
        ],
        select: {
          id: true,
          title: true,
          body: true,
          details: true,
          createdAt: true,
          approvedAt: true,
          rejectedAt: true,
          answer: true,
          user: { select: { name: true } },
        },
      }),
      db.product.findMany({
        where: { id: { not: id } },
        orderBy: [{ nameEn: 'asc' }, { id: 'asc' }],
        select: { id: true, nameFa: true, nameEn: true },
      }),
    ]);
  if (!product) notFound();
  return (
    <>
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
      <ProductReviewModeration
        locale={locale}
        productId={id}
        reviews={reviews.map(({ user, ...review }) => ({
          ...review,
          user: {
            name: user.name,
            image: user.image?.startsWith('data:image/webp;base64,')
              ? `/api/admin/users/${encodeURIComponent(user.id)}/avatar`
              : null,
          },
        }))}
      />
      <section
        id="product-questions"
        className="mx-4 mb-5 scroll-mt-24 rounded-box border border-base-content/10 bg-base-100 p-4 sm:mx-5"
      >
        <h2 className="mb-3 font-semibold">
          {(locale === 'fa' ? fa : en).productDetails.questions}
        </h2>
        <ProductQuestions
          locale={locale}
          productId={id}
          questions={questions}
          moderation
        />
      </section>
    </>
  );
}
