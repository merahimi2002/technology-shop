import Link from 'next/link';
import { CircleCheck, CircleX, Clock, Star } from 'lucide-react';
import { createFormatter, createTranslator } from 'next-intl';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import {
  ProductFeedbackAuthor,
  ProductFeedbackEmpty,
} from './product-feedback-display';
import { ProductReviewForm } from './product-review-form';

const reviewStatus = {
  pending: { icon: Clock, color: 'alert-warning', message: 'reviewPending' },
  approved: {
    icon: CircleCheck,
    color: 'alert-success',
    message: 'reviewPublished',
  },
  rejected: { icon: CircleX, color: 'alert-error', message: 'reviewRejected' },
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
  ownReview: 'pending' | 'approved' | 'rejected' | null;
  accountHref?: string;
}) {
  const locale = routeLocale === 'fa' ? 'fa' : 'en';
  const messages = locale === 'fa' ? fa : en;
  const t = createTranslator({ locale, messages, namespace: 'productDetails' });
  const format = createFormatter({ locale, timeZone: 'UTC' });
  const status = ownReview ? reviewStatus[ownReview] : null;
  const StatusIcon = status?.icon;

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
      ) : status && StatusIcon ? (
        <p role="status" className={`alert alert-soft ${status.color}`}>
          <StatusIcon size={18} aria-hidden="true" />
          <span>{t(status.message)}</span>
        </p>
      ) : (
        <ProductReviewForm productId={productId} />
      )}
    </div>
  );
}
