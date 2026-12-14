import { createFormatter, createTranslator } from 'next-intl';
import Link from 'next/link';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import { AccountAvatar } from '@/components/store/account-avatar';
import { ProductRatingStars } from '@/components/store/product-rating-stars';
import { ImagePreview } from '@/components/ui/image-preview';
import { TableCell, TableHead, TableRow } from '@/components/ui/table';
import { AdminReviewsTable } from './admin-reviews-table';
import { AdminReviewText } from './admin-review-text';
import { ProductFeedbackApproval } from './product-feedback-approval';

export function ProductReviewModeration({
  locale: routeLocale,
  reviews,
}: {
  locale: string;
  reviews: {
    id: string;
    product: { id: string; name: string; image: string | null };
    body: string;
    rating: number;
    title: string | null;
    approvedAt: Date | null;
    rejectedAt: Date | null;
    createdAt: Date;
    user: { name: string | null; image: string | null };
  }[];
}) {
  const locale = routeLocale === 'fa' ? 'fa' : 'en';
  const messages = locale === 'fa' ? fa : en;
  const labels = createTranslator({
    locale,
    messages,
    namespace: 'productDetails',
  });
  const format = createFormatter({ locale, timeZone: 'UTC' });
  return (
    <AdminReviewsTable rowCount={reviews.length}>
      {reviews.map((review) => {
        const status = review.approvedAt
          ? 'approved'
          : review.rejectedAt
            ? 'rejected'
            : 'pending';
        return (
          <TableRow key={review.id}>
            <TableHead
              scope="row"
              className="font-normal max-md:z-10 max-md:bg-base-200 md:static md:bg-transparent"
            >
              <Link
                href={`/${locale}/admin/products/${encodeURIComponent(review.product.id)}`}
                className="group flex min-w-0 items-center gap-2.5 rounded-box focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="size-10 shrink-0 [&_img]:min-h-0 [&>span]:grid-rows-[minmax(0,1fr)]">
                  <ImagePreview image={review.product.image} size={48} />
                </span>
                <bdi className="font-semibold wrap-anywhere group-hover:text-primary">
                  {review.product.name}
                </bdi>
              </Link>
            </TableHead>
            <TableCell>
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="size-9 shrink-0">
                  <AccountAvatar
                    name={review.user.name}
                    image={review.user.image}
                    size={36}
                  />
                </span>
                <div className="min-w-0">
                  <bdi className="block text-sm font-semibold wrap-anywhere">
                    {review.user.name?.trim() || labels('reviewAuthor')}
                  </bdi>
                  <time
                    dateTime={review.createdAt.toISOString()}
                    className="block text-xs text-base-content/65"
                  >
                    {format.dateTime(review.createdAt, {
                      dateStyle: 'medium',
                    })}
                  </time>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <span className="inline-flex">
                <ProductRatingStars score={review.rating} size={12} />
                <span className="sr-only">
                  {labels('ratingLabel', {
                    score: format.number(review.rating),
                  })}
                </span>
              </span>
            </TableCell>
            <TableCell>
              <AdminReviewText title={review.title} body={review.body} />
            </TableCell>
            <TableCell>
              <ProductFeedbackApproval
                productId={review.product.id}
                entryId={review.id}
                kind="review"
                status={status}
              />
            </TableCell>
          </TableRow>
        );
      })}
      {!reviews.length && (
        <TableRow>
          <TableCell colSpan={5} className="text-center text-base-content/65">
            {labels('noReviews')}
          </TableCell>
        </TableRow>
      )}
    </AdminReviewsTable>
  );
}
