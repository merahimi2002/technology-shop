'use client';

import { useActionState, useState } from 'react';
import { useTranslations } from 'next-intl';
import { submitProductQuestion } from '@/app/[locale]/(store)/products/[slug]/question-actions';
import { FormError } from '@/components/ui/form-error';
import { RequiredFieldLabel } from './required-field-label';

export function ProductQuestionForm({ productId }: { productId: string }) {
  const t = useTranslations('productDetails');
  const [result, action, pending] = useActionState(
    submitProductQuestion.bind(null, productId),
    null,
  );
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [details, setDetails] = useState('');

  if (result === 'submitted') {
    return (
      <p role="status" className="alert alert-info">
        {t('questionSubmitted')}
      </p>
    );
  }
  return (
    <form
      action={action}
      aria-label={t('askQuestion')}
      className="rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5"
    >
      <h3 className="mb-1 font-bold">{t('askQuestion')}</h3>
      <p className="text-sm text-base-content/75">{t('questionHint')}</p>
      <fieldset disabled={pending}>
        <label className="fieldset">
          <span className="fieldset-legend">
            <RequiredFieldLabel>{t('questionTitle')}</RequiredFieldLabel>
          </span>
          <input
            name="title"
            type="text"
            className="input w-full"
            required
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="fieldset">
          <span className="fieldset-legend">
            <RequiredFieldLabel>{t('questionBody')}</RequiredFieldLabel>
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
        <label className="fieldset">
          <span className="fieldset-legend">{t('questionDetails')}</span>
          <textarea
            name="details"
            className="textarea w-full"
            rows={3}
            maxLength={2000}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
          />
        </label>
        {result && (
          <FormError>
            {t(
              result === 'invalid'
                ? 'questionInvalid'
                : result === 'signIn'
                  ? 'questionSignIn'
                  : 'questionFailed',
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
          {t('submitQuestion')}
        </button>
      </fieldset>
    </form>
  );
}
