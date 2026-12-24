'use client';
import { openCustomerDialog } from './customer-results';

import { CgNotes } from 'react-icons/cg';
import { useTranslations } from 'next-intl';
import { useId, useRef } from 'react';
import { ModalCloseButton } from '@/components/modal-close-button';

const previewWordLimit = 10;

function preview(value: string) {
  const words = value.trim().split(/\s+/);
  return words.length > previewWordLimit
    ? `${words.slice(0, previewWordLimit).join(' ')}…`
    : value;
}

export function AdminFeedbackText({
  title,
  body,
  kind,
}: {
  title: string | null;
  body: string;
  kind: 'review' | 'question';
}) {
  const t = useTranslations();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const shortTitle = title && preview(title);
  const shortBody = preview(body);
  const truncatedTitle = shortTitle !== title;
  const truncatedBody = shortBody !== body;
  const openable = truncatedTitle || truncatedBody || kind === 'question';
  const fullTextLabel = t(
    kind === 'question'
      ? 'adminProducts.fullQuestion'
      : 'adminProducts.fullReview',
  );

  const showFullText = (
    <span
      className="tooltip tooltip-top tooltip-primary ms-1 inline-flex align-middle focus-within:tooltip-open"
      data-tip={fullTextLabel}
    >
      <button
        type="button"
        className="btn btn-square btn-xs btn-soft btn-primary"
        aria-label={fullTextLabel}
        aria-haspopup="dialog"
        onClick={() => openCustomerDialog(dialog.current)}
      >
        <CgNotes size={16} aria-hidden="true" />
      </button>
    </span>
  );

  return (
    <>
      {title && (
        <p dir="auto" className="text-start font-bold wrap-anywhere">
          {shortTitle}
          {truncatedTitle && !truncatedBody && showFullText}
        </p>
      )}
      <p
        dir="auto"
        className="mt-1 text-start text-sm leading-loose whitespace-pre-line text-base-content/80 wrap-anywhere"
      >
        {shortBody}
        {openable && (!truncatedTitle || truncatedBody) && showFullText}
      </p>
      {openable && (
        <>
          <dialog ref={dialog} className="modal" aria-labelledby={titleId}>
            <div className="modal-box glass-header rounded-3xl text-start">
              <div className="flex items-start justify-between gap-4">
                <h2
                  id={titleId}
                  dir="auto"
                  className="min-w-0 text-start text-lg font-bold wrap-anywhere"
                >
                  {title || fullTextLabel}
                </h2>
                <ModalCloseButton label={t('common.closeDialog')} />
              </div>
              <p
                dir="auto"
                className="mt-4 text-start leading-loose whitespace-pre-line wrap-anywhere"
              >
                {body}
              </p>
            </div>
            <form method="dialog" className="modal-backdrop">
              <button aria-label={t('common.closeDialog')}>
                {t('common.close')}
              </button>
            </form>
          </dialog>
        </>
      )}
    </>
  );
}
