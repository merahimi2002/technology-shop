import { downloadCategoryImage } from '@/lib/category-image';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/session';
import { canAccessAdmin } from '@/lib/auth/admin-access';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/api/slides/[id]/image'>,
) {
  const headers = {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  const { id } = await params;

  try {
    const draft = new URL(_request.url).searchParams.get('draft') === '1';
    if (draft) {
      const user = await getCurrentUser();
      if (!user || !canAccessAdmin(user.role))
        return new Response(null, { status: 404, headers });
    }
    const db = getDb();
    const query = {
      where: { id },
      select: { imagePath: true },
    } as const;
    const slide = draft
      ? await db.homeSlide.findUnique(query)
      : await db.publishedSlide.findUnique(query);
    if (!slide?.imagePath) return new Response(null, { status: 404, headers });

    const image = await downloadCategoryImage(slide.imagePath);
    if (!image) return new Response(null, { status: 404, headers });

    return new Response(image, {
      headers: { ...headers, 'Content-Type': 'image/webp' },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
