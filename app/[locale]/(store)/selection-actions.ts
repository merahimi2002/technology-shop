'use server';

import { z } from 'zod';
import type { Prisma } from '@/generated/prisma/client';
import type { StorefrontSelection } from '@/components/store/storefront-selections';
import { getCurrentUser } from '@/lib/auth/session';
import { getDb } from '@/lib/db';

const target = z.object({
  collection: z.enum(['cart', 'favorite', 'compare']),
  slug: z.string().min(1).max(200),
  variantId: z
    .string()
    .regex(/^[\w-]{1,128}$/)
    .optional(),
  operation: z.enum(['toggle', 'remove', 'increase', 'decrease', 'import']),
  quantity: z.number().int().positive().max(2147483647).optional(),
});

const productFields = {
  id: true,
  slug: true,
  nameFa: true,
  nameEn: true,
  images: { orderBy: { position: 'asc' }, take: 1, select: { path: true } },
} satisfies Prisma.ProductSelect;

async function updateSelection(
  db: Prisma.TransactionClient,
  userId: string,
  input: z.infer<typeof target>,
) {
  const { collection, slug, operation } = input;
  if (collection === 'cart') {
    const variantId =
      input.variantId ??
      (operation === 'import'
        ? (
            await db.productVariant.findFirst({
              where: {
                isActive: true,
                stock: { gt: 0 },
                product: { slug, status: 'ACTIVE' },
              },
              orderBy: [{ price: 'asc' }, { id: 'asc' }],
              select: { id: true },
            })
          )?.id
        : undefined);
    if (!variantId) return;
    const variant = await db.productVariant.findFirst({
      where: { id: variantId, product: { slug } },
      select: {
        isActive: true,
        stock: true,
        product: { select: { status: true } },
      },
    });
    const cart = await db.cart.findUnique({
      where: { userId },
      select: { id: true },
    });
    const existing =
      cart &&
      (await db.cartItem.findUnique({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
      }));
    if (existing && (operation === 'remove' || operation === 'toggle')) {
      await db.cartItem.delete({ where: { id: existing.id } });
      return;
    }
    if (
      !variant?.isActive ||
      variant.stock < 1 ||
      variant.product.status !== 'ACTIVE'
    )
      return;
    if ((operation === 'increase' || operation === 'decrease') && !existing)
      return;
    if (operation === 'remove') return;
    const requested =
      operation === 'import'
        ? Math.max(input.quantity ?? 1, existing?.quantity ?? 1)
        : Math.min(existing?.quantity ?? 1, variant.stock) +
          (operation === 'increase' ? 1 : operation === 'decrease' ? -1 : 0);
    const quantity = Math.min(variant.stock, Math.max(1, requested));
    if (existing) {
      await db.cartItem.update({
        where: { id: existing.id },
        data: { quantity },
      });
    } else {
      const ownerCart =
        cart ??
        (await db.cart.upsert({
          where: { userId },
          create: { userId },
          update: {},
          select: { id: true },
        }));
      await db.cartItem.create({
        data: { cartId: ownerCart.id, variantId, quantity },
      });
    }
    return;
  }

  if (operation === 'increase' || operation === 'decrease') return;
  const product = await db.product.findUnique({
    where: { slug },
    select: {
      id: true,
      status: true,
      variants: {
        where: { isActive: true, stock: { gt: 0 } },
        take: 1,
        select: { id: true },
      },
    },
  });
  if (!product) return;
  const data = {
    userId,
    productId: product.id,
    kind:
      collection === 'favorite' ? ('FAVORITE' as const) : ('COMPARE' as const),
  };
  const where = { userId_kind_productId: data };
  const exists = await db.savedProduct.findUnique({
    where,
    select: { productId: true },
  });
  if (exists && (operation === 'remove' || operation === 'toggle')) {
    await db.savedProduct.delete({ where });
  } else if (
    !exists &&
    operation !== 'remove' &&
    product.status === 'ACTIVE' &&
    product.variants.length
  ) {
    await db.savedProduct.create({ data });
  }
}

export async function syncAccountSelections(
  accountId: string,
  locale: string,
  changes: unknown = [],
) {
  const parsed = z.array(target).max(100).safeParse(changes);
  if (!parsed.success || (locale !== 'fa' && locale !== 'en')) return null;
  try {
    const user = await getCurrentUser();
    if (!user || user.id !== accountId) return null;
    const db = getDb();
    if (parsed.data.length) {
      for (let attempt = 0; ; attempt++) {
        try {
          await db.$transaction(
            async (tx) => {
              for (const change of parsed.data)
                await updateSelection(tx, user.id, change);
            },
            { isolationLevel: 'Serializable' },
          );
          break;
        } catch (error) {
          if (
            attempt === 2 ||
            !error ||
            typeof error !== 'object' ||
            !('code' in error) ||
            !['P2034', 'P2002'].includes(String(error.code))
          )
            throw error;
        }
      }
    }
    const [cart, saved] = await Promise.all([
      db.cartItem.findMany({
        where: { cart: { userId: user.id } },
        orderBy: { id: 'asc' },
        include: {
          variant: { include: { product: { select: productFields } } },
        },
      }),
      db.savedProduct.findMany({
        where: { userId: user.id },
        orderBy: { productId: 'asc' },
        include: { product: { select: productFields } },
      }),
    ]);
    const persian = locale === 'fa';
    const imageUrl = (path?: string | null) =>
      path ? `/api/products/images/${encodeURIComponent(path)}` : null;
    const productSelection = (
      product: Prisma.ProductGetPayload<{ select: typeof productFields }>,
    ): StorefrontSelection => ({
      href: `/${locale}/products/${encodeURIComponent(product.slug)}`,
      name: persian ? product.nameFa : product.nameEn,
      image: imageUrl(product.images[0]?.path),
    });
    return {
      cart: cart.map(({ variant, quantity }) => {
        const color = persian ? variant.colorFa : variant.colorEn;
        const selection = productSelection(variant.product);
        return {
          ...selection,
          quantity,
          image:
            imageUrl(
              variant.coverImagePath ?? variant.alternateImagePaths[0],
            ) ?? (color ? null : selection.image),
          variant: {
            id: variant.id,
            model: persian ? variant.nameFa : variant.nameEn,
            color,
          },
        };
      }),
      favorite: saved
        .filter(({ kind }) => kind === 'FAVORITE')
        .map(({ product }) => productSelection(product)),
      compare: saved
        .filter(({ kind }) => kind === 'COMPARE')
        .map(({ product }) => productSelection(product)),
    };
  } catch {
    return null;
  }
}
