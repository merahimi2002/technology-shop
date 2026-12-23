import { validArticleSlot } from '@/lib/articles';
import { downloadCategoryImage } from '@/lib/category-image';
import { getDb } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/api/articles/[slot]/image'>,
) {
  const headers = {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  const { slot } = await params;
  if (!validArticleSlot(slot))
    return new Response(null, { status: 404, headers });

  try {
    const article = await getDb().homeArticle.findUnique({
      where: { slot: Number(slot) },
      select: { imagePath: true },
    });
    if (!article?.imagePath)
      return new Response(null, { status: 404, headers });

    const image = await downloadCategoryImage(article.imagePath);
    if (!image) return new Response(null, { status: 404, headers });

    return new Response(image, {
      headers: { ...headers, 'Content-Type': 'image/webp' },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
