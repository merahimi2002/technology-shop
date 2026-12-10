import { publishedFeedbackAvatar } from '@/lib/product-feedback-avatar';

export async function GET(
  _request: Request,
  { params }: RouteContext<'/api/products/questions/[id]/avatar'>,
) {
  return publishedFeedbackAvatar('question', (await params).id);
}
