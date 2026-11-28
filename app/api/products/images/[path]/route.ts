import {
  downloadCategoryImage,
  isCategoryImagePath,
  productImageBucket,
} from '@/lib/category-image';
import { getDb } from '@/lib/db';

const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export async function GET(
  _request: Request,
  { params }: RouteContext<'/api/products/images/[path]'>,
) {
  const { path } = await params;
  if (!isCategoryImagePath(path))
    return new Response(null, { status: 404, headers });
  try {
    const record = await getDb().productImage.findFirst({
      where: { path, product: { status: 'ACTIVE' } },
      select: { path: true },
    });
    const image =
      record && (await downloadCategoryImage(record.path, productImageBucket));
    if (!image) return new Response(null, { status: 404, headers });
    return new Response(image, {
      headers: { ...headers, 'Content-Type': 'image/webp' },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
