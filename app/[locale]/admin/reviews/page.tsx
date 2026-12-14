import { Suspense } from 'react';
import { AdminFeedbackFilters } from '@/components/admin/admin-feedback-filters';
import { AdminFeedbackTable } from '@/components/admin/admin-feedback-table';
import { ProductFeedbackModeration } from '@/components/admin/product-feedback-moderation';
import { Pagination } from '@/components/pagination';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { parseAdminPageSize } from '@/lib/pagination';
import type { Prisma } from '@/generated/prisma/client';

type Props = PageProps<'/[locale]/admin/reviews'>;

async function Reviews({ params, searchParams }: Props) {
  const { locale } = await params;
  const { page, pageSize, product, author, q, status, rating } =
    await searchParams;
  const productId =
    typeof product === 'string' && /^[\w-]{1,128}$/.test(product)
      ? product
      : undefined;
  const authorId =
    typeof author === 'string' && /^[\w-]{1,128}$/.test(author)
      ? author
      : undefined;
  const search = typeof q === 'string' ? q.trim().slice(0, 120) : '';
  const decision =
    status === 'pending' || status === 'approved' || status === 'rejected'
      ? status
      : '';
  const score =
    typeof rating === 'string' && /^[1-5]$/.test(rating) ? rating : '';
  const filters = new URLSearchParams();
  if (productId) filters.set('product', productId);
  if (authorId) filters.set('author', authorId);
  if (search) filters.set('q', search);
  if (decision) filters.set('status', decision);
  if (score) filters.set('rating', score);
  const size = parseAdminPageSize(pageSize);
  const query = filters.toString();
  const returnQuery = new URLSearchParams(filters);
  if (pageSize !== undefined) returnQuery.set('pageSize', String(size));
  if (typeof page === 'string' && /^\d+$/.test(page))
    returnQuery.set('page', page);
  await requireAdminUser(
    locale,
    returnQuery.size ? `/reviews?${returnQuery}` : '/reviews',
  );

  const db = getDb();
  const authorOrder: Prisma.UserOrderByWithRelationInput[] = [
    { ['name']: 'asc' },
    { id: 'asc' },
  ];
  const match = { contains: search, mode: 'insensitive' as const };
  const where: Prisma.ProductReviewWhereInput = {
    ...(productId && { productId }),
    ...(authorId && { userId: authorId }),
    ...(score && { rating: Number(score) }),
    ...(decision && {
      approvedAt: decision === 'approved' ? { not: null } : null,
      rejectedAt: decision === 'rejected' ? { not: null } : null,
    }),
    ...(search && {
      OR: [
        { title: match },
        { body: match },
        { user: { name: match } },
        { product: { OR: [{ nameFa: match }, { nameEn: match }] } },
      ],
    }),
  };
  const [total, reviewedProducts, reviewAuthors] = await Promise.all([
    db.productReview.count({ where }),
    db.product.findMany({
      where: { reviews: { some: {} } },
      orderBy: [
        { [locale === 'fa' ? 'nameFa' : 'nameEn']: 'asc' },
        { id: 'asc' },
      ],
      select: { id: true, nameFa: true, nameEn: true },
    }),
    db.user.findMany({
      where: { productReviews: { some: {} } },
      orderBy: authorOrder,
      select: { id: true, name: true, email: true },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / size));
  const requested =
    typeof page === 'string' && /^\d+$/.test(page) ? Number(page) : 1;
  const current = Math.max(1, Math.min(pages, requested));
  const reviews = await db.productReview.findMany({
    where,
    skip: (current - 1) * size,
    take: size,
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
      product: {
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
      },
      user: { select: { id: true, name: true, image: true } },
    },
  });
  const pathname = `/${locale}/admin/reviews`;
  return (
    <>
      <AdminFeedbackFilters
        pathname={pathname}
        query={query}
        pageSize={size}
        products={reviewedProducts.map(({ id, nameFa, nameEn }) => ({
          value: id,
          label: locale === 'fa' ? nameFa : nameEn,
        }))}
        authors={reviewAuthors.map(({ id, name, email }) => ({
          value: id,
          label: name?.trim() || email,
        }))}
      />
      <ProductFeedbackModeration
        locale={locale}
        entries={reviews.map(({ product, user, ...review }) => ({
          ...review,
          product: {
            id: product.id,
            name: locale === 'fa' ? product.nameFa : product.nameEn,
            image: product.images[0]
              ? `/api/admin/products/images/${encodeURIComponent(product.images[0].path)}`
              : null,
          },
          user: {
            name: user.name,
            image: user.image?.startsWith('data:image/webp;base64,')
              ? `/api/admin/users/${encodeURIComponent(user.id)}/avatar`
              : null,
          },
        }))}
      />
      <div className="border-t border-base-content/10 px-6 py-4 sm:px-8">
        <Pagination
          page={current}
          pageCount={pages}
          pageSize={size}
          pathname={pathname}
          query={query}
          total={total}
        />
      </div>
    </>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<AdminFeedbackTable />}>
      <Reviews {...props} />
    </Suspense>
  );
}
