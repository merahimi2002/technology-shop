'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { moderateProductFeedback } from '@/app/[locale]/admin/products/review-actions';
import { FormError } from '@/components/ui/form-error';

type Status = 'pending' | 'approved' | 'rejected';

export function ProductFeedbackApproval({
  productId,
  entryId,
  kind,
  status,
}: {
  productId: string;
  entryId: string;
  kind: 'review' | 'question';
  status: Status;
}) {
  const t = useTranslations('adminProducts');
  const [result, action, pending] = useActionState(
    moderateProductFeedback.bind(null, kind, productId, entryId, status),
    null,
  );

  return (
    <form action={action} className="mt-2">
      <fieldset disabled={pending} className="flex flex-wrap gap-2">
        {status !== 'approved' && (
          <button
            type="submit"
            name="decision"
            value="approved"
            className="btn btn-soft btn-success btn-sm"
          >
            {t(kind === 'question' ? 'approveQuestion' : 'approveReview')}
          </button>
        )}
        {status !== 'rejected' && (
          <button
            type="submit"
            name="decision"
            value="rejected"
            className="btn btn-soft btn-error btn-sm"
          >
            {t('rejectFeedback')}
          </button>
        )}
        {status !== 'pending' && (
          <button
            type="submit"
            name="decision"
            value="pending"
            className="btn btn-soft btn-sm"
          >
            {t(
              status === 'approved'
                ? 'revokeFeedbackApproval'
                : 'returnFeedbackToPending',
            )}
          </button>
        )}
        {pending && (
          <span
            className="loading loading-spinner loading-xs self-center"
            aria-hidden="true"
          />
        )}
      </fieldset>
      {result === 'failed' && <FormError>{t('moderationFailed')}</FormError>}
    </form>
  );
}
