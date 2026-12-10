'use client';

import { useActionState, useState } from 'react';
import { useTranslations } from 'next-intl';
import { saveProductQuestionAnswer } from '@/app/[locale]/admin/products/review-actions';
import { FormError } from '@/components/ui/form-error';

export function ProductQuestionAnswer({
  productId,
  questionId,
  answer,
}: {
  productId: string;
  questionId: string;
  answer: string | null;
}) {
  const t = useTranslations('adminProducts');
  const [draft, setDraft] = useState(answer ?? '');
  const [result, action, pending] = useActionState(
    saveProductQuestionAnswer.bind(null, productId, questionId),
    null,
  );
  return (
    <form action={action} className="mt-3 border-t border-base-300 pt-2">
      <label className="fieldset">
        <span className="fieldset-legend">{t('questionAnswer')}</span>
        <textarea
          name="answer"
          className="textarea w-full"
          rows={3}
          maxLength={2000}
          value={draft}
          disabled={pending}
          onChange={(event) => setDraft(event.target.value)}
        />
      </label>
      <button
        type="submit"
        className="btn btn-soft btn-primary btn-sm"
        disabled={pending || draft.trim() === (answer ?? '')}
      >
        {pending && (
          <span
            className="loading loading-spinner loading-xs"
            aria-hidden="true"
          />
        )}
        {t('saveQuestionAnswer')}
      </button>
      {result === 'failed' && (
        <FormError>{t('questionAnswerFailed')}</FormError>
      )}
    </form>
  );
}
