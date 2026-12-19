'use client';
import { toast } from 'sonner';

import { Check, Pencil } from 'lucide-react';
import { RiQuestionAnswerLine } from 'react-icons/ri';
import { useActionState, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { saveProductQuestionAnswer } from '@/app/[locale]/admin/products/review-actions';
import { ModalCloseButton } from '@/components/modal-close-button';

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
  const common = useTranslations('common');
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const label = t(answer ? 'editQuestionAnswer' : 'writeQuestionAnswer');
  const saveLabel = t('saveQuestionAnswer');
  const AnswerIcon = answer ? Pencil : RiQuestionAnswerLine;
  const [draft, setDraft] = useState(answer ?? '');
  const [, action, pending] = useActionState(
    async (_failed: boolean, data: FormData) => {
      const result = await saveProductQuestionAnswer(
        productId,
        questionId,
        null,
        data,
      ).catch(() => 'failed' as const);
      if (result === 'saved') {
        dialog.current?.close();
        toast.success(
          t(
            String(data.get('answer') ?? '').trim()
              ? 'answerSaved'
              : 'answerRemoved',
          ),
        );
      } else toast.error(t('questionAnswerFailed'));
      return result === 'failed';
    },
    false,
  );
  return (
    <>
      <span
        className="tooltip tooltip-top tooltip-primary focus-within:tooltip-open"
        data-tip={label}
      >
        <button
          type="button"
          className="btn btn-square btn-soft btn-primary btn-sm"
          aria-label={label}
          aria-haspopup="dialog"
          onClick={() => {
            setDraft(answer ?? '');
            dialog.current?.showModal();
          }}
        >
          <AnswerIcon size={16} aria-hidden="true" />
        </button>
      </span>
      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby={titleId}
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
      >
        <div className="modal-box glass-header rounded-3xl text-start">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-lg font-bold">
              {label}
            </h2>
            <ModalCloseButton
              label={common('closeDialog')}
              disabled={pending}
            />
          </div>
          <form action={action} className="grid justify-items-start gap-3">
            <textarea
              name="answer"
              aria-label={t('questionAnswer')}
              className="textarea w-full"
              dir="auto"
              rows={5}
              maxLength={2000}
              value={draft}
              disabled={pending}
              onChange={(event) => setDraft(event.target.value)}
            />
            <span
              className="tooltip tooltip-top tooltip-primary focus-within:tooltip-open"
              data-tip={saveLabel}
            >
              <button
                type="submit"
                className="btn btn-square btn-soft btn-primary btn-sm"
                aria-label={saveLabel}
                disabled={pending || draft.trim() === (answer ?? '')}
              >
                {pending ? (
                  <span
                    className="loading loading-spinner loading-xs"
                    aria-hidden="true"
                  />
                ) : (
                  <Check size={16} aria-hidden="true" />
                )}
              </button>
            </span>
          </form>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button disabled={pending} aria-label={common('closeDialog')}>
            {common('close')}
          </button>
        </form>
      </dialog>
    </>
  );
}
