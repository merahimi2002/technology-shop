import Link from 'next/link';
import { Star } from 'lucide-react';
import { createFormatter, createTranslator } from 'next-intl';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import {
  ProductFeedbackAuthor,
  ProductFeedbackEmpty,
  ProductFeedbackStatus,
  type FeedbackStatus,
} from './product-feedback-display';
import { ProductReviewForm } from './product-review-form';

const reviewStatusMessages = {
  pending: 'reviewPending',
  approved: 'reviewPublished',
  rejected: 'reviewRejected',
} as const;

export function ProductReviews({
  locale: routeLocale,
  productId,
  reviews,
  ownReview,
  accountHref,
}: {
  locale: string;
  productId: string;
  reviews: {
    id: string;
    rating: number;
    title: string | null;
    body: string;
    createdAt: Date;
    user: { name: string | null; image: string | null };
  }[];
  ownReview: FeedbackStatus | null;
  accountHref?: string;
}) {
  const locale = routeLocale === 'fa' ? 'fa' : 'en';
  const messages = locale === 'fa' ? fa : en;
  const t = createTranslator({ locale, messages, namespace: 'productDetails' });
  const format = createFormatter({ locale, timeZone: 'UTC' });

  return (
    <div className="space-y-3">
      {reviews.length ? (
        <ul className="grid gap-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <ProductFeedbackAuthor
                  name={review.user.name}
                  image={review.user.image}
                  fallbackName={t('reviewAuthor')}
                />
                <span className="badge badge-soft badge-warning">
                  <Star size={14} aria-hidden="true" className="fill-current" />
                  {t('ratingLabel', { score: format.number(review.rating) })}
                </span>
                <time
                  dateTime={review.createdAt.toISOString()}
                  className="text-xs text-base-content/70"
                >
                  {format.dateTime(review.createdAt, { dateStyle: 'medium' })}
                </time>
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
            </li>
          ))}
        </ul>
      ) : (
        <ProductFeedbackEmpty message={t('noReviews')} />
      )}
      {accountHref ? (
        <Link href={accountHref} className="btn btn-soft btn-primary btn-sm">
          {t('reviewSignIn')}
        </Link>
      ) : ownReview ? (
        <ProductFeedbackStatus
          status={ownReview}
          message={t(reviewStatusMessages[ownReview])}
        />
      ) : (
        <ProductReviewForm productId={productId} />
      )}
    </div>
  );
}
