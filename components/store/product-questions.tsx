import Link from 'next/link';
import { createFormatter, createTranslator } from 'next-intl';
import { Logo } from '@/components/logo';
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
  status?: FeedbackStatus;
  user: { name: string | null; image?: string | null };
};

function detectQuestionLanguage(text: string) {
  if (/^[A-Z\d]+(?:[-_][A-Z\d]+)+[?؟.]?$/.test(text.trim())) return;
  const persianLetters =
    text.match(/[اآأإؤئبپتثجچحخدذرزژسشصضطظعغفقکكگلمنوهیيىة]/g)?.length ?? 0;
  const englishLetters = text.match(/[a-z]/gi)?.length ?? 0;
  if (persianLetters === englishLetters) return;
  if (persianLetters > englishLetters) return 'fa';
  return 'en';
}

export function ProductQuestions({
  locale: routeLocale,
  productId,
  questions,
  accountHref,
}: {
  locale: string;
  productId: string;
  questions: Question[];
  accountHref?: string;
}) {
  const locale = routeLocale === 'fa' ? 'fa' : 'en';
  const messages = locale === 'fa' ? fa : en;
  const t = createTranslator({ locale, messages, namespace: 'productDetails' });
  const brandName = messages.brand.name;
  const format = createFormatter({ locale, timeZone: 'UTC' });
  const visibleQuestions = questions.filter(({ body, title, answer }) => {
    const language =
      detectQuestionLanguage(body) ??
      detectQuestionLanguage(title) ??
      detectQuestionLanguage(answer ?? '');
    return language === undefined || language === locale;
  });
  const ownQuestionCount = visibleQuestions.filter(
    ({ status }) => status,
  ).length;

  return (
    <div className="space-y-3">
      {visibleQuestions.length ? (
        <ul className="grid gap-3">
          {visibleQuestions.map((question) => (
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
                <div className="mt-3 ms-3 rounded-box border border-primary/20 bg-primary/5 p-3 sm:ms-6">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Logo
                      label={brandName}
                      aria-hidden="true"
                      className="size-6 shrink-0"
                    />
                    <span>{brandName}</span>
                  </div>
                  <p
                    dir="auto"
                    className="mt-1 text-start text-sm leading-loose whitespace-pre-line wrap-anywhere"
                  >
                    {question.answer}
                  </p>
                </div>
              )}
              {question.status && (
                <div className="mt-3">
                  <ProductFeedbackStatus
                    status={question.status}
                    message={t(questionStatusMessages[question.status])}
                  />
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
        <ProductQuestionForm
          key={`${productId}:${ownQuestionCount}`}
          productId={productId}
        />
      )}
    </div>
  );
}
