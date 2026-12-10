'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/session';
import { getDb } from '@/lib/db';

const questionInput = z.object({
  productId: z.string().min(1).max(128),
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(2000),
  details: z
    .string()
    .trim()
    .max(2000)
    .transform((value) => value || null),
});

export async function submitProductQuestion(
  productId: string,
  _previous: 'submitted' | 'invalid' | 'signIn' | 'failed' | null,
  formData: FormData,
) {
  if (!(formData instanceof FormData)) return 'invalid' as const;
  const parsed = questionInput.safeParse({
    productId,
    title: formData.get('title'),
    body: formData.get('body'),
    details: formData.get('details') ?? '',
  });
  if (!parsed.success) return 'invalid' as const;
  const user = await getCurrentUser();
  if (!user?.id) return 'signIn' as const;

  try {
    const outcome = await getDb().$transaction(async (tx) => {
      const product = await tx.product.findFirst({
        where: { id: productId, status: 'ACTIVE' },
        select: { id: true },
      });
      if (!product) return 'invalid' as const;
      await tx.productQuestion.create({
        data: { ...parsed.data, userId: user.id },
        select: { id: true },
      });
      return 'submitted' as const;
    });
    if (outcome === 'submitted') {
      revalidatePath('/[locale]/admin/products', 'layout');
    }
    return outcome;
  } catch {
    return 'failed' as const;
  }
}
