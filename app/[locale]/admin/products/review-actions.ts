'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { getCurrentUser } from '@/lib/auth/session';
import { getDb } from '@/lib/db';

const entryIdSchema = z.string().regex(/^[\w-]{1,128}$/);
const moderationSchema = z.object({
  kind: z.enum(['review', 'question']),
  productId: entryIdSchema,
  entryId: entryIdSchema,
  current: z.enum(['pending', 'approved', 'rejected']),
  next: z.enum(['pending', 'approved', 'rejected']),
});

function refreshFeedback() {
  revalidatePath('/[locale]/admin/products', 'layout');
  revalidatePath('/[locale]/admin/reviews', 'page');
  revalidatePath('/[locale]/admin/questions', 'page');
  revalidatePath('/[locale]/(store)/products/[slug]', 'page');
}

export async function moderateProductFeedback(
  kind: 'review' | 'question',
  productId: string,
  entryId: string,
  current: 'pending' | 'approved' | 'rejected',
  _previous: 'saved' | 'failed' | null,
  formData: FormData,
) {
  if (!(formData instanceof FormData)) return 'failed' as const;
  const parsed = moderationSchema.safeParse({
    kind,
    productId,
    entryId,
    current,
    next: formData.get('decision'),
  });
  if (!parsed.success || parsed.data.current === parsed.data.next)
    return 'failed' as const;
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'failed' as const;

  const where = {
    id: parsed.data.entryId,
    productId: parsed.data.productId,
    approvedAt: current === 'approved' ? { not: null } : null,
    rejectedAt: current === 'rejected' ? { not: null } : null,
  };
  const now = new Date();
  const data = {
    approvedAt: parsed.data.next === 'approved' ? now : null,
    rejectedAt: parsed.data.next === 'rejected' ? now : null,
  };
  try {
    const db = getDb();
    const { count } =
      parsed.data.kind === 'review'
        ? await db.productReview.updateMany({ where, data })
        : await db.productQuestion.updateMany({ where, data });
    if (!count) return 'failed' as const;
    refreshFeedback();
    return 'saved' as const;
  } catch {
    return 'failed' as const;
  }
}

export async function saveProductQuestionAnswer(
  productId: string,
  questionId: string,
  _previous: 'saved' | 'failed' | null,
  formData: FormData,
) {
  if (!(formData instanceof FormData)) return 'failed' as const;
  const parsed = z
    .object({
      productId: entryIdSchema,
      questionId: entryIdSchema,
      answer: z.string().trim().max(2000),
    })
    .safeParse({ productId, questionId, answer: formData.get('answer') });
  if (!parsed.success) return 'failed' as const;
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) return 'failed' as const;

  try {
    const { count } = await getDb().productQuestion.updateMany({
      where: { id: parsed.data.questionId, productId: parsed.data.productId },
      data: { answer: parsed.data.answer || null },
    });
    if (!count) return 'failed' as const;
    refreshFeedback();
    return 'saved' as const;
  } catch {
    return 'failed' as const;
  }
}
