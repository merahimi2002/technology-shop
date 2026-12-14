import Link from 'next/link';
import { createFormatter, createTranslator } from 'next-intl';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
import { ProductQuestionForm } from './product-question-form';
import {
  ProductFeedbackAuthor,
  ProductFeedbackEmpty,
  ProductFeedbackStatus,
  type FeedbackStatus,
} from './product-feedback-display';

const questionStatusMessages = {
  pending: 'questionSubmitted',
  approved: 'questionPublished',
  rejected: 'questionRejected',
} as const;

type Question = {
  id: string;
  title: string;
  body: string;
  createdAt: Date;
  answer: string | null;
  user: { name: string | null; image?: string | null };
};

export function ProductQuestions({
  locale: routeLocale,
  productId,
  questions,
  ownQuestion,
  accountHref,
}: {
  locale: string;
  productId: string;
  questions: Question[];
  ownQuestion: { id: string; status: FeedbackStatus } | null;
  accountHref?: string;
}) {
  const locale = routeLocale === 'fa' ? 'fa' : 'en';
  const messages = locale === 'fa' ? fa : en;
  const t = createTranslator({ locale, messages, namespace: 'productDetails' });
  const format = createFormatter({ locale, timeZone: 'UTC' });

  return (
    <div className="space-y-3">
      {questions.length ? (
        <ul className="grid gap-3">
          {questions.map((question) => (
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
              {question.answer && (
                <div className="mt-3 rounded-box border border-primary/20 bg-primary/5 p-3">
                  <h4 className="text-sm font-bold">{t('storeAnswer')}</h4>
                  <p
                    dir="auto"
                    className="mt-1 text-start text-sm leading-loose whitespace-pre-line wrap-anywhere"
                  >
                    {question.answer}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <ProductFeedbackEmpty message={t('noQuestions')} />
      )}
      {accountHref ? (
        <Link href={accountHref} className="btn btn-soft btn-primary btn-sm">
          {t('questionSignIn')}
        </Link>
      ) : (
        <>
          {ownQuestion && (
            <ProductFeedbackStatus
              status={ownQuestion.status}
              message={t(questionStatusMessages[ownQuestion.status])}
            />
          )}
          <ProductQuestionForm
            key={ownQuestion?.id ?? productId}
            productId={productId}
          />
        </>
      )}
    </div>
  );
}
