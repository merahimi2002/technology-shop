'use server';

import { z } from 'zod';
import { getDb } from '@/lib/db';

const variantIds = z.array(z.string().regex(/^[\w-]{1,128}$/)).max(100);

export async function readCartAvailability(input: string[]) {
  const parsed = variantIds.safeParse(input);
  if (!parsed.success) return null;
  if (!parsed.data.length) return [];

  try {
    const variants = await getDb().productVariant.findMany({
      where: {
        id: { in: parsed.data },
        isActive: true,
        product: { status: 'ACTIVE' },
      },
      select: { id: true, price: true, originalPrice: true, stock: true },
    });
    return variants.map(({ id, price, originalPrice, stock }) => ({
      id,
      price: price.toFixed(0),
      originalPrice: originalPrice?.toFixed(0) ?? null,
      stock,
    }));
  } catch {
    return null;
  }
}
