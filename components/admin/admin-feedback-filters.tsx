'use client';
import { SearchableSelect } from '@/components/ui/searchable-select';

import { Search } from 'lucide-react';
import Form from 'next/form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFormatter, useTranslations } from 'next-intl';

export function AdminFeedbackFilters({
  kind = 'review',
  pathname,
  query,
  pageSize,
  products,
  authors,
}: {
  kind?: 'review' | 'question';
  pathname: string;
  query: string;
  pageSize: number;
  products: { value: string; label: string }[];
  authors: { value: string; label: string | null }[];
}) {
  const t = useTranslations('adminProducts');
  const all = useTranslations('searchableSelect');
  const format = useFormatter();
  const searchLabel = t(
    kind === 'review' ? 'searchReviews' : 'searchQuestions',
  );
  const router = useRouter();
  const filters = new URLSearchParams(query);
  filters.set('pageSize', String(pageSize));
  const search = filters.get('q') ?? '';
  const searchParams = new URLSearchParams(filters);
  searchParams.delete('q');
  const groups = [
    {
      field: 'status',
      label: t('status'),
      reset: t('allStatuses'),
      options: [
        { value: 'pending', label: t('reviewAwaitingApproval') },
        { value: 'approved', label: t('reviewApproved') },
        { value: 'rejected', label: t('feedbackRejected') },
      ],
    },
    kind === 'question'
      ? {
          field: 'reply',
          label: t('questionAnswerStatus'),
          reset: t('allQuestionAnswers'),
          options: [
            { value: 'answered', label: t('questionAnswered') },
            { value: 'unanswered', label: t('questionUnanswered') },
          ],
        }
      : {
          field: 'rating',
          label: t('rating'),
          reset: t('allReviewRatings'),
          options: [5, 4, 3, 2, 1].map((value) => ({
            value: String(value),
            label: format.number(value),
          })),
        },
    {
      field: 'product',
      label: t('product'),
      reset: t('clearReviewProduct'),
      options: products,
    },
    {
      field: 'author',
      label: t('reviewAuthorFilter'),
      reset: t('clearReviewAuthor'),
      options: authors.map(({ value, label }) => ({
        value,
        label: label || t('reviewAuthorFilter'),
      })),
    },
  ];

  return (
    <div className="grid min-w-0 gap-3 px-4 pt-4 sm:px-5">
      <Form
        action={pathname}
        scroll={false}
        role="search"
        aria-label={searchLabel}
        className="input w-full rounded-full bg-base-200/80 sm:max-w-md"
      >
        <button
          type="submit"
          aria-label={searchLabel}
          className="btn btn-ghost btn-circle btn-xs shrink-0 text-primary"
        >
          <Search size={18} aria-hidden="true" />
        </button>
        <input
          key={search}
          type="search"
          name="q"
          defaultValue={search}
          maxLength={120}
          className="text-start"
          aria-label={searchLabel}
          placeholder={t(
            kind === 'review'
              ? 'reviewSearchPlaceholder'
              : 'questionSearchPlaceholder',
          )}
        />
        {Array.from(searchParams, ([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
      </Form>
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        {groups.map(({ field, label, reset, options }, index) => {
          const otherFilters = new URLSearchParams(filters);
          otherFilters.delete(field);
          return (
            <div
              key={field}
              className="flex min-w-0 max-w-full items-center gap-3"
            >
              {index > 0 && (
                <div
                  aria-hidden="true"
                  className="divider divider-horizontal divider-secondary mx-0 my-0 hidden self-stretch sm:flex"
                />
              )}
              <span className="shrink-0 text-base font-bold text-base-content">
                {label}
              </span>
              {field === 'product' || field === 'author' ? (
                <SearchableSelect
                  label={label}
                  options={options}
                  allLabel={
                    field === 'product' ? all('products') : all('authors')
                  }
                  value={filters.get(field) ?? ''}
                  onChange={(value) => {
                    const next = new URLSearchParams(otherFilters);
                    next.delete('page');
                    if (value) next.set(field, value);
                    router.push(`${pathname}?${next}`, { scroll: false });
                  }}
                />
              ) : (
                <Form
                  key={query}
                  action={pathname}
                  scroll={false}
                  aria-label={label}
                  className="filter min-w-0 gap-y-1 [&_input[type=radio]]:max-w-full [&_input[type=radio]]:truncate"
                  onChange={(event) => event.currentTarget.requestSubmit()}
                  onReset={(event) => {
                    event.preventDefault();
                    router.push(`${pathname}?${otherFilters}`, {
                      scroll: false,
                    });
                  }}
                >
                  {Array.from(otherFilters, ([key, value]) => (
                    <input key={key} type="hidden" name={key} value={value} />
                  ))}
                  <input
                    type="reset"
                    value="×"
                    aria-label={reset}
                    className="btn btn-square btn-sm btn-soft btn-error"
                  />
                  {options.map((option) => (
                    <input
                      key={option.value}
                      type="radio"
                      name={field}
                      value={option.value}
                      aria-label={option.label}
                      title={option.label}
                      defaultChecked={filters.get(field) === option.value}
                      className="btn btn-sm btn-soft btn-primary"
                    />
                  ))}
                </Form>
              )}
            </div>
          );
        })}
        {query && (
          <>
            <div
              aria-hidden="true"
              className="divider divider-horizontal divider-secondary mx-0 my-0 hidden self-stretch sm:flex"
            />
            <Link
              href={`${pathname}?pageSize=${pageSize}`}
              scroll={false}
              className="btn btn-sm btn-soft btn-error"
            >
              {t('clear')}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
