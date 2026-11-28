import { downloadCategoryImage } from '@/lib/category-image';
import { getDb } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/api/categories/[id]/image'>,
) {
  const headers = {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  const { id } = await params;

  try {
    const category = await getDb().category.findUnique({
      where: { id },
      select: { imagePath: true },
    });
    if (!category?.imagePath)
      return new Response(null, { status: 404, headers });

    const image = await downloadCategoryImage(category.imagePath);
    if (!image) return new Response(null, { status: 404, headers });

    return new Response(image, {
      headers: { ...headers, 'Content-Type': 'image/webp' },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
