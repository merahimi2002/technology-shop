import { createFormatter, createTranslator } from 'next-intl';
import Link from 'next/link';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import { AccountAvatar } from '@/components/store/account-avatar';
import { ProductRatingStars } from '@/components/store/product-rating-stars';
import { ImagePreview } from '@/components/ui/image-preview';
import { CustomerRecord, CustomerField } from './customer-results';
import { AdminFeedbackTable } from './admin-feedback-table';
import { AdminFeedbackText } from './admin-feedback-text';
import { ProductQuestionAnswer } from './product-question-answer';
import { ProductFeedbackApproval } from './product-feedback-approval';

export function ProductFeedbackModeration({
  locale: routeLocale,
  kind = 'review',
  entries,
}: {
  locale: string;
  kind?: 'review' | 'question';
  entries: ({
    id: string;
    product: { id: string; name: string; image: string | null };
    body: string;
    title: string | null;
    approvedAt: Date | null;
    rejectedAt: Date | null;
    createdAt: Date;
    user: { name: string | null; image: string | null };
  } & ({ rating: number } | { answer: string | null }))[];
}) {
  const locale = routeLocale === 'fa' ? 'fa' : 'en';
  const messages = locale === 'fa' ? fa : en;
  const labels = createTranslator({
    locale,
    messages,
    namespace: 'productDetails',
  });
  const admin = createTranslator({
    locale,
    messages,
    namespace: 'adminProducts',
  });
  const format = createFormatter({ locale, timeZone: 'UTC' });
  return (
    <AdminFeedbackTable
      key={JSON.stringify(entries.map((entry) => entry.id))}
      kind={kind}
      rowCount={entries.length}
      empty={
        kind === 'question' ? admin('noMatchingQuestions') : labels('noReviews')
      }
    >
      {entries.map((entry, index) => {
        const status = entry.approvedAt
          ? 'approved'
          : entry.rejectedAt
            ? 'rejected'
            : 'pending';
        const question = 'answer' in entry ? entry : null;
        const textCell = (
          <CustomerField quote>
            <AdminFeedbackText
              kind={kind}
              title={entry.title}
              body={entry.body}
            />
          </CustomerField>
        );
        const statusCell = (
          <CustomerField footer>
            <ProductFeedbackApproval
              productId={entry.product.id}
              entryId={entry.id}
              kind={kind}
              status={status}
              currentAction={
                question && (
                  <ProductQuestionAnswer
                    productId={entry.product.id}
                    questionId={entry.id}
                    answer={question.answer}
                  />
                )
              }
            />
          </CustomerField>
        );
        return (
          <CustomerRecord
            key={entry.id}
            index={index}
            heading={
              <Link
                href={`/${locale}/admin/products/${encodeURIComponent(entry.product.id)}`}
                className="group flex min-w-0 items-center gap-2.5 rounded-box focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span
                  data-catalog-preview
                  className="size-10 shrink-0 in-[[data-customer-header]]:size-14 in-[[data-customer-header]]:rounded-xl in-[[data-customer-header]]:bg-base-100 in-[[data-customer-header]]:p-1.5 [&_img]:min-h-0 [&>span]:grid-rows-[minmax(0,1fr)]"
                >
                  <ImagePreview image={entry.product.image} size={48} />
                </span>
                <bdi className="font-semibold wrap-anywhere group-hover:text-primary">
                  {entry.product.name}
                </bdi>
              </Link>
            }
          >
            <CustomerField>
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="size-9 shrink-0">
                  <AccountAvatar
                    name={entry.user.name}
                    image={entry.user.image}
                    size={36}
                  />
                </span>
                <div className="min-w-0">
                  <bdi className="block text-sm font-semibold wrap-anywhere">
                    {entry.user.name?.trim() || labels('reviewAuthor')}
                  </bdi>
                  <time
                    dateTime={entry.createdAt.toISOString()}
                    className="block text-xs text-base-content/65"
                  >
                    {format.dateTime(entry.createdAt, {
                      dateStyle: 'medium',
                    })}
                  </time>
                </div>
              </div>
            </CustomerField>
            {question && textCell}
            <CustomerField
              compact
              label={admin(question ? 'questionAnswerStatus' : 'rating')}
            >
              {!('rating' in entry) ? (
                <span
                  className={
                    entry.answer
                      ? 'badge badge-soft badge-success'
                      : 'badge badge-soft badge-warning'
                  }
                >
                  {admin(
                    entry.answer ? 'questionAnswered' : 'questionUnanswered',
                  )}
                </span>
              ) : (
                <span className="inline-flex">
                  <ProductRatingStars score={entry.rating} size={12} />
                  <span className="sr-only">
                    {labels('ratingLabel', {
                      score: format.number(entry.rating),
                    })}
                  </span>
                </span>
              )}
            </CustomerField>
            {question ? statusCell : textCell}
            {!question && statusCell}
          </CustomerRecord>
        );
      })}
    </AdminFeedbackTable>
  );
}
