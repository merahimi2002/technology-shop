import Link from 'next/link';
import { createFormatter, createTranslator } from 'next-intl';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import { ProductFeedbackApproval } from '@/components/admin/product-feedback-approval';
import { ProductQuestionAnswer } from '@/components/admin/product-question-answer';
import { ProductQuestionForm } from './product-question-form';
import {
  ProductFeedbackAuthor,
  ProductFeedbackEmpty,
} from './product-feedback-display';

type Question = {
  id: string;
  title: string;
  body: string;
  details: string | null;
  createdAt: Date;
  approvedAt: Date | null;
  rejectedAt: Date | null;
  answer: string | null;
  user: { name: string | null; image?: string | null };
};

export function ProductQuestions({
  locale: routeLocale,
  productId,
  questions,
  accountHref,
  moderation = false,
}: {
  locale: string;
  productId: string;
  questions: Question[];
  accountHref?: string;
  moderation?: boolean;
}) {
  const locale = routeLocale === 'fa' ? 'fa' : 'en';
  const messages = locale === 'fa' ? fa : en;
  const t = createTranslator({ locale, messages, namespace: 'productDetails' });
  const admin = createTranslator({
    locale,
    messages,
    namespace: 'adminProducts',
  });
  const format = createFormatter({ locale, timeZone: 'UTC' });

  return (
    <div className="space-y-3">
      {questions.length ? (
        <ul className="grid gap-3">
          {questions.map((question) => {
            const status = question.approvedAt
              ? 'approved'
              : question.rejectedAt
                ? 'rejected'
                : 'pending';
            return (
              <li
                key={question.id}
                className="rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <ProductFeedbackAuthor
                    name={question.user.name}
                    image={question.user.image}
                    fallbackName={t('reviewAuthor')}
                  />
                  <time
                    dateTime={question.createdAt.toISOString()}
                    className="text-xs text-base-content/70"
                  >
                    {format.dateTime(question.createdAt, {
                      dateStyle: 'medium',
                    })}
                  </time>
                  {moderation && (
                    <span
                      className={`badge badge-soft ${status === 'approved' ? 'badge-success' : status === 'rejected' ? 'badge-error' : 'badge-warning'}`}
                    >
                      {admin(
                        status === 'approved'
                          ? 'reviewApproved'
                          : status === 'rejected'
                            ? 'feedbackRejected'
                            : 'reviewAwaitingApproval',
                      )}
                    </span>
                  )}
                </div>
                <h3
                  dir="auto"
                  className="mt-3 text-start font-bold wrap-anywhere"
                >
                  {question.title}
                </h3>
                <p
                  dir="auto"
                  className="mt-2 text-start text-sm leading-loose whitespace-pre-line wrap-anywhere"
                >
                  {question.body}
                </p>
                {question.details && (
                  <p
                    dir="auto"
                    className="mt-2 border-s-2 border-base-300 ps-3 text-start text-sm leading-loose whitespace-pre-line text-base-content/75 wrap-anywhere"
                  >
                    {question.details}
                  </p>
                )}
                {moderation ? (
                  <>
                    <ProductFeedbackApproval
                      productId={productId}
                      entryId={question.id}
                      kind="question"
                      status={status}
                    />
                    <ProductQuestionAnswer
                      productId={productId}
                      questionId={question.id}
                      answer={question.answer}
                    />
                  </>
                ) : (
                  question.answer && (
                    <div className="mt-3 rounded-box border border-primary/20 bg-primary/5 p-3">
                      <h4 className="text-sm font-bold">{t('storeAnswer')}</h4>
                      <p
                        dir="auto"
                        className="mt-1 text-start text-sm leading-loose whitespace-pre-line wrap-anywhere"
                      >
                        {question.answer}
                      </p>
                    </div>
                  )
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <ProductFeedbackEmpty message={t('noQuestions')} />
      )}
      {!moderation &&
        (accountHref ? (
          <Link href={accountHref} className="btn btn-soft btn-primary btn-sm">
            {t('questionSignIn')}
          </Link>
        ) : (
          <ProductQuestionForm productId={productId} />
        ))}
    </div>
  );
}
