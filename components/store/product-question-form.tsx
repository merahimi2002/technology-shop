'use client';

import { useActionState, useState } from 'react';
import { useTranslations } from 'next-intl';
import { submitProductQuestion } from '@/app/[locale]/(store)/products/[slug]/question-actions';
import { FormError } from '@/components/ui/form-error';
import { ProductFeedbackStatus } from './product-feedback-display';
import { RequiredFieldLabel } from './required-field-label';

export function ProductQuestionForm({ productId }: { productId: string }) {
  const t = useTranslations('productDetails');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [result, action, pending] = useActionState(
    async (
      previous: Awaited<ReturnType<typeof submitProductQuestion>> | null,
      formData: FormData,
    ) => {
      const outcome = await submitProductQuestion(
        productId,
        previous,
        formData,
      );
      if (outcome === 'submitted') {
        setTitle('');
        setBody('');
      }
      return outcome;
    },
    null,
  );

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
        {result === 'submitted' ? (
          <ProductFeedbackStatus
            status="pending"
            message={t('questionSubmitted')}
          />
        ) : (
          result && (
            <FormError>
              {t(
                result === 'invalid'
                  ? 'questionInvalid'
                  : result === 'signIn'
                    ? 'questionSignIn'
                    : 'questionFailed',
              )}
            </FormError>
          )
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
