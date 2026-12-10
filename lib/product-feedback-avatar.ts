import 'server-only';
import { getDb } from '@/lib/db';

const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export async function publishedFeedbackAvatar(
  kind: 'review' | 'question',
  id: string,
) {
  if (!/^[\w-]{1,128}$/.test(id))
    return new Response(null, { status: 404, headers });

  const db = getDb();
  const query = {
    where: {
      id,
      approvedAt: { not: null },
      product: { status: 'ACTIVE' as const },
      user: { disabledAt: null },
    },
    select: { user: { select: { image: true } } },
  };
  const feedback =
    kind === 'question'
      ? await db.productQuestion.findFirst(query)
      : await db.productReview.findFirst(query);
  const prefix = 'data:image/webp;base64,';
  const image = feedback?.user.image;
  if (!image?.startsWith(prefix))
    return new Response(null, { status: 404, headers });

  return new Response(Buffer.from(image.slice(prefix.length), 'base64'), {
    headers: { ...headers, 'Content-Type': 'image/webp' },
  });
}
