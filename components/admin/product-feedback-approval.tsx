'use client';
import { useCatalogView } from './catalog-view';
import { toast } from 'sonner';

import { useActionState, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Check, Clock, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { moderateProductFeedback } from '@/app/[locale]/admin/products/review-actions';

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
  currentAction,
}: {
  productId: string;
  entryId: string;
  kind: 'review' | 'question';
  status: Status;
  currentAction?: ReactNode;
}) {
  const t = useTranslations('adminProducts');
  const cards = useCatalogView() === 'cards';
  const [, action, pending] = useActionState(
    async (_previous: 'saved' | 'failed' | null, data: FormData) => {
      const outcome = await moderateProductFeedback(
        kind,
        productId,
        entryId,
        status,
        _previous,
        data,
      ).catch(() => 'failed' as const);
      if (outcome === 'saved')
        toast.success(
          t(kind === 'review' ? 'reviewStatusSaved' : 'questionStatusSaved'),
        );
      else toast.error(t('moderationFailed'));
      return outcome;
    },
    null,
  );
  const current = reviewStatuses.find(({ value }) => value === status)!;
  const CurrentIcon = current.Icon;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {cards ? (
          <span
            className={
              'badge badge-sm badge-soft me-auto h-auto min-h-6 py-1 ' +
              (status === 'approved'
                ? 'badge-success'
                : status === 'rejected'
                  ? 'badge-error'
                  : 'badge-warning')
            }
          >
            <CurrentIcon size={14} aria-hidden />
            {t(current.labelKey)}
          </span>
        ) : (
          <>
            <div className="flex items-center gap-2">
              {currentAction}
              <span
                className={`tooltip tooltip-top ${current.tooltip} focus-within:tooltip-open`}
                data-tip={t(current.labelKey)}
              >
                <span
                  role="img"
                  aria-label={t(current.labelKey)}
                  tabIndex={0}
                  className={`grid size-8 place-items-center rounded-field focus-visible:outline-2 ${current.text}`}
                >
                  <CurrentIcon size={18} aria-hidden="true" />
                </span>
              </span>
            </div>
            <span
              aria-hidden="true"
              className="divider divider-horizontal divider-secondary mx-0 my-0 self-stretch"
            />
          </>
        )}
        {cards && currentAction}
        <form action={action}>
          <fieldset
            disabled={pending}
            aria-label={t('status')}
            className="flex gap-2"
          >
            {reviewStatuses
              .filter(({ value }) => value !== status)
              .map(({ value, labelKey, color, tooltip, Icon }) => (
                <span
                  key={value}
                  className={`tooltip tooltip-top ${tooltip} focus-within:tooltip-open`}
                  data-tip={t(labelKey)}
                >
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
                </span>
              ))}
          </fieldset>
        </form>
      </div>
    </div>
  );
}
