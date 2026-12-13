import { Suspense } from 'react';
import { Pagination } from '@/components/pagination';
import { AdminSelectionsTable } from '@/components/admin/admin-selections-table';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { getDb } from '@/lib/db';
import { DEFAULT_PAGE_SIZE } from '@/lib/pagination';

type Props = PageProps<'/[locale]/admin/selections'>;

async function Selections({ params, searchParams }: Props) {
  const { locale } = await params;
  await requireAdminUser(locale, '/selections');
  const persian = locale === 'fa';
  const { page } = await searchParams;
  const db = getDb();
  const where = {
    OR: [{ cart: { items: { some: {} } } }, { savedProducts: { some: {} } }],
  };
  const total = await db.user.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE));
  const requested =
    typeof page === 'string' && /^\d+$/.test(page) ? Number(page) : 1;
  const current = Math.max(1, Math.min(pageCount, requested));
  const product = {
    select: {
      nameFa: true,
      nameEn: true,
      images: { orderBy: { position: 'asc' }, take: 1, select: { path: true } },
    },
  } as const;
  const users = await db.user.findMany({
    where,
    orderBy: { id: 'asc' },
    skip: (current - 1) * DEFAULT_PAGE_SIZE,
    take: DEFAULT_PAGE_SIZE,
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      updatedAt: true,
      cart: {
        select: {
          items: {
            select: {
              id: true,
              quantity: true,
              variant: {
                select: {
                  nameFa: true,
                  nameEn: true,
                  colorFa: true,
                  colorEn: true,
                  coverImagePath: true,
                  alternateImagePaths: true,
                  product,
                },
              },
            },
          },
        },
      },
      savedProducts: { select: { kind: true, productId: true, product } },
    },
  });
  const name = (entry: { nameFa: string; nameEn: string }) =>
    persian ? entry.nameFa : entry.nameEn;
  const image = (path?: string | null) =>
    path ? `/api/admin/products/images/${encodeURIComponent(path)}` : null;
  const rows = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image?.startsWith('data:image/webp;base64,')
      ? `/api/admin/users/${encodeURIComponent(user.id)}/avatar?v=${user.updatedAt.getTime()}`
      : null,
    cart:
      user.cart?.items.map(({ id, variant, quantity }) => ({
        id,
        image: image(
          variant.coverImagePath ??
            variant.alternateImagePaths[0] ??
            variant.product.images[0]?.path,
        ),
        text: [
          name(variant.product),
          name(variant),
          persian ? variant.colorFa : variant.colorEn,
        ]
          .filter(Boolean)
          .join(' · '),
        quantity,
      })) ?? [],
    favorite: user.savedProducts
      .filter(({ kind }) => kind === 'FAVORITE')
      .map(({ productId, product }) => ({
        id: productId,
        image: image(product.images[0]?.path),
        text: name(product),
      })),
    compare: user.savedProducts
      .filter(({ kind }) => kind === 'COMPARE')
      .map(({ productId, product }) => ({
        id: productId,
        image: image(product.images[0]?.path),
        text: name(product),
      })),
  }));

  return (
    <>
      <AdminSelectionsTable rows={rows} />
      {pageCount > 1 && (
        <div className="border-t border-base-content/10 px-6 py-4 sm:px-8">
          <Pagination
            page={current}
            pageCount={pageCount}
            pathname={`/${locale}/admin/selections`}
            total={total}
          />
        </div>
      )}
    </>
  );
}

export default function AdminSelections(props: Props) {
  return (
    <Suspense fallback={<AdminSelectionsTable />}>
      <Selections {...props} />
    </Suspense>
  );
}
