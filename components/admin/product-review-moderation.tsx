import { createFormatter, createTranslator } from 'next-intl';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import { AccountAvatar } from '@/components/store/account-avatar';
import { ProductFeedbackApproval } from './product-feedback-approval';

export function ProductReviewModeration({
  locale: routeLocale,
  productId,
  reviews,
}: {
  locale: string;
  productId: string;
  reviews: {
    id: string;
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
  const t = createTranslator({ locale, messages, namespace: 'adminProducts' });
  const labels = createTranslator({
    locale,
    messages,
    namespace: 'productDetails',
  });
  const format = createFormatter({ locale, timeZone: 'UTC' });
  return (
    <section
      id="customer-reviews"
      className="mx-4 mb-5 scroll-mt-24 rounded-box border border-base-content/10 bg-base-100 p-4 sm:mx-5"
    >
      <h2 className="mb-3 font-semibold">{labels('reviews')}</h2>
      {reviews.length ? (
        <ul className="grid gap-3">
          {reviews.map((review) => {
            const status = review.approvedAt
              ? 'approved'
              : review.rejectedAt
                ? 'rejected'
                : 'pending';
            return (
              <li
                key={review.id}
                className="rounded-box border border-base-300 p-3"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <span className="size-8 shrink-0">
                      <AccountAvatar
                        name={review.user.name}
                        image={review.user.image}
                        size={32}
                      />
                    </span>
                    <bdi className="font-semibold wrap-anywhere">
                      {review.user.name?.trim() || labels('reviewAuthor')}
                    </bdi>
                  </span>
                  <span className="text-sm">
                    {labels('ratingLabel', {
                      score: format.number(review.rating),
                    })}
                  </span>
                  <time
                    dateTime={review.createdAt.toISOString()}
                    className="text-xs text-base-content/70"
                  >
                    {format.dateTime(review.createdAt, { dateStyle: 'medium' })}
                  </time>
                  <span
                    className={`badge badge-soft ${status === 'approved' ? 'badge-success' : status === 'rejected' ? 'badge-error' : 'badge-warning'}`}
                  >
                    {t(
                      status === 'approved'
                        ? 'reviewApproved'
                        : status === 'rejected'
                          ? 'feedbackRejected'
                          : 'reviewAwaitingApproval',
                    )}
                  </span>
                </div>
                {review.title && (
                  <h3
                    dir="auto"
                    className="mt-3 text-start font-bold wrap-anywhere"
                  >
                    {review.title}
                  </h3>
                )}
                <p
                  dir="auto"
                  className="mt-2 text-start text-sm leading-loose whitespace-pre-line wrap-anywhere"
                >
                  {review.body}
                </p>
                <ProductFeedbackApproval
                  productId={productId}
                  entryId={review.id}
                  kind="review"
                  status={status}
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-base-content/75">{labels('noReviews')}</p>
      )}
    </section>
  );
}
