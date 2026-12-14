'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { getDb } from '@/lib/db';

const reviewInput = z.object({
  productId: z.string().min(1).max(128),
  rating: z.enum(['1', '2', '3', '4', '5']).transform(Number),
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(2000),
});

export async function submitProductReview(
  productId: string,
  _previous: 'submitted' | 'duplicate' | 'invalid' | 'signIn' | 'failed' | null,
  formData: FormData,
) {
  const parsed = reviewInput.safeParse({
    productId,
    rating: formData.get('rating'),
    title: formData.get('title'),
    body: formData.get('body'),
  });
  if (!parsed.success) return 'invalid' as const;
  const user = await getCurrentUser();
  if (!user?.id) return 'signIn' as const;
  const db = getDb();
  try {
    const outcome = await db.$transaction(async (tx) => {
      const product = await tx.product.findFirst({
        where: { id: productId, status: 'ACTIVE' },
        select: { id: true },
      });
      if (!product) return 'invalid' as const;
      const { count } = await tx.productReview.createMany({
        data: { ...parsed.data, userId: user.id },
        skipDuplicates: true,
      });
      return count ? ('submitted' as const) : ('duplicate' as const);
    });
    if (outcome === 'submitted') {
      revalidatePath('/[locale]/admin/products', 'layout');
      revalidatePath('/[locale]/admin/reviews', 'page');
    }
    return outcome;
  } catch {
    return 'failed' as const;
  }
}
