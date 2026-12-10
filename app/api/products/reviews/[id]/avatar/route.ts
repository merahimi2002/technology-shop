import { publishedFeedbackAvatar } from '@/lib/product-feedback-avatar';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/api/products/reviews/[id]/avatar'>,
) {
  return publishedFeedbackAvatar('review', (await params).id);
}
