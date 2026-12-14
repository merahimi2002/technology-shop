'use client';

import { Fragment, useActionState, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Check, Clock, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { moderateProductFeedback } from '@/app/[locale]/admin/products/review-actions';
import { FormError } from '@/components/ui/form-error';

type Status = 'pending' | 'approved' | 'rejected';

const reviewStatuses = [
  {
    value: 'approved',
    labelKey: 'reviewApproved',
    color: 'btn-success',
    text: 'text-success',
    tooltip: 'tooltip-success',
    Icon: Check,
  },
  {
    value: 'pending',
    labelKey: 'reviewAwaitingApproval',
    color: 'btn-warning',
    text: 'text-warning',
    tooltip: 'tooltip-warning',
    Icon: Clock,
  },
  {
    value: 'rejected',
    labelKey: 'feedbackRejected',
    color: 'btn-error',
    text: 'text-error',
    tooltip: 'tooltip-error',
    Icon: X,
  },
] as const;

function ReviewDecisionIcon({
  value,
  children,
}: {
  value: Status;
  children: ReactNode;
}) {
  const { pending, data } = useFormStatus();
  return pending && data?.get('decision') === value ? (
    <span className="loading loading-spinner loading-xs" aria-hidden="true" />
  ) : (
    children
  );
}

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
  const orderedStatuses = [...reviewStatuses].sort(
    (left, right) =>
      Number(right.value === status) - Number(left.value === status),
  );

  return (
    <form action={action} className={kind === 'question' ? 'mt-2' : undefined}>
      <fieldset
        disabled={pending}
        aria-label={t('status')}
        className="flex flex-wrap gap-2"
      >
        {kind === 'review' &&
          orderedStatuses.map(
            ({ value, labelKey, color, text, tooltip, Icon }) => {
              const current = value === status;
              return (
                <Fragment key={value}>
                  <span
                    className={`tooltip tooltip-top ${tooltip} focus-within:tooltip-open`}
                    data-tip={t(labelKey)}
                  >
                    {current ? (
                      <span
                        role="img"
                        aria-label={t(labelKey)}
                        tabIndex={0}
                        className={`grid size-8 place-items-center rounded-field focus-visible:outline-2 ${text}`}
                      >
                        <Icon size={18} aria-hidden="true" />
                      </span>
                    ) : (
                      <button
                        type="submit"
                        name="decision"
                        value={value}
                        aria-label={t(labelKey)}
                        className={`btn btn-square btn-sm btn-soft ${color}`}
                      >
                        <ReviewDecisionIcon value={value}>
                          <Icon size={18} aria-hidden="true" />
                        </ReviewDecisionIcon>
                      </button>
                    )}
                  </span>
                  {current && (
                    <span
                      aria-hidden="true"
                      className="divider divider-horizontal divider-secondary mx-0 my-0 self-stretch"
                    />
                  )}
                </Fragment>
              );
            },
          )}
        {kind === 'question' && status !== 'approved' && (
          <button
            type="submit"
            name="decision"
            value="approved"
            className="btn btn-soft btn-success btn-sm"
          >
            {t('approveQuestion')}
          </button>
        )}
        {kind === 'question' && status !== 'rejected' && (
          <button
            type="submit"
            name="decision"
            value="rejected"
            className="btn btn-soft btn-error btn-sm"
          >
            {t('rejectFeedback')}
          </button>
        )}
        {kind === 'question' && status !== 'pending' && (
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
        {kind === 'question' && pending && (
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
