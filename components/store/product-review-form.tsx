'use client';

import { useActionState, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { submitProductReview } from '@/app/[locale]/(store)/products/[slug]/review-actions';
import { FormError } from '@/components/ui/form-error';
import { RequiredFieldLabel } from './required-field-label';

export function ProductReviewForm({ productId }: { productId: string }) {
  const t = useTranslations('productDetails');
  const format = useFormatter();
  const [result, action, pending] = useActionState(
    submitProductReview.bind(null, productId),
    null,
  );
  const [rating, setRating] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  if (result === 'submitted' || result === 'duplicate') {
    return (
      <p
        role="status"
        className={`alert alert-soft ${result === 'submitted' ? 'alert-warning' : 'alert-info'}`}
      >
        {t(result === 'submitted' ? 'reviewPending' : 'reviewAlreadySubmitted')}
      </p>
    );
  }

  return (
    <form
      action={action}
      aria-label={t('writeReview')}
      className="rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5"
    >
      <h3 className="mb-1 font-bold">{t('writeReview')}</h3>
      <p className="text-sm text-base-content/75">{t('reviewHint')}</p>
      <fieldset disabled={pending}>
        <fieldset className="fieldset mt-2 w-fit max-w-full">
          <legend className="fieldset-legend">
            <RequiredFieldLabel>{t('reviewScore')}</RequiredFieldLabel>
          </legend>
          <div className="rating rating-lg gap-1">
            {[1, 2, 3, 4, 5].map((score) => (
              <input
                key={score}
                type="radio"
                name="rating"
                value={score}
                checked={rating === String(score)}
                onChange={(event) => setRating(event.target.value)}
                required
                aria-label={t('ratingLabel', { score: format.number(score) })}
                className="mask mask-star-2 bg-warning focus-visible:bg-primary"
              />
            ))}
          </div>
        </fieldset>
        <label className="fieldset">
          <span className="fieldset-legend">
            <RequiredFieldLabel>{t('reviewTitle')}</RequiredFieldLabel>
          </span>
          <input
            type="text"
            name="title"
            className="input w-full"
            required
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="fieldset">
          <span className="fieldset-legend">
            <RequiredFieldLabel>{t('reviewBody')}</RequiredFieldLabel>
          </span>
          <textarea
            name="body"
            className="textarea w-full"
            rows={4}
            required
            maxLength={2000}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        </label>
        {result && (
          <FormError>
            {t(
              result === 'invalid'
                ? 'reviewInvalid'
                : result === 'signIn'
                  ? 'reviewSignIn'
                  : 'reviewFailed',
            )}
          </FormError>
        )}
        <button
          type="submit"
          className="btn btn-primary btn-sm mt-2"
          disabled={pending}
        >
          {pending && (
            <span
              className="loading loading-spinner loading-xs"
              aria-hidden="true"
            />
          )}
          {t('submitReview')}
        </button>
      </fieldset>
    </form>
  );
}
