'use client';
import { AdminActionButton } from '@/components/admin/admin-action-button';
import { toast } from 'sonner';

import { useId, useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Trash2 } from 'lucide-react';
import { ModalCloseButton } from '@/components/modal-close-button';
import { deleteCategory } from '@/app/[locale]/admin/categories/actions';

export function CategoryDeleteButton({
  category,
  card = false,
}: {
  card?: boolean;
  category: {
    id: string;
    slug: string;
    nameFa: string;
    nameEn: string;
    imagePath: string | null;
  };
}) {
  const t = useTranslations('adminProducts');
  const locale = useLocale();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [pending, startTransition] = useTransition();
  return (
    <>
      <span
        className="tooltip tooltip-top tooltip-error focus-within:tooltip-open"
        data-tip={t('deleteCategory')}
      >
        <button
          type="button"
          className={
            card
              ? 'btn btn-soft btn-error btn-circle'
              : 'btn btn-square btn-sm btn-soft btn-error'
          }
          aria-label={t('deleteCategory')}
          aria-haspopup="dialog"
          onClick={() => {
            dialog.current?.showModal();
          }}
        >
          <Trash2 size={18} aria-hidden="true" />
        </button>
      </span>
      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby={title}
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
      >
        <div className="modal-box">
          <div className="flex items-start justify-between gap-3">
            <h2
              id={title}
              className="flex items-center gap-2 text-lg font-bold"
            >
              <Trash2
                size={20}
                className="shrink-0 text-error"
                aria-hidden="true"
              />
              {t('confirmCategoryDelete', {
                name: locale === 'fa' ? category.nameFa : category.nameEn,
              })}
            </h2>
            <ModalCloseButton disabled={pending} label={t('cancel')} />
          </div>
          <p className="mt-4 text-sm leading-7 text-base-content/70">
            {t('deleteCategoryDescription')}
          </p>

          <form
            className="modal-action"
            onSubmit={(event) => {
              event.preventDefault();
              startTransition(async () => {
                const response = await deleteCategory(category).catch(
                  () => 'unavailable' as const,
                );
                if (response === 'saved') {
                  dialog.current?.close();
                  toast.success(t('categoryDeleted'));
                  router.refresh();
                } else toast.error(t(`results.${response}`));
              });
            }}
          >
            <button
              type="button"
              className="btn btn-ghost"
              disabled={pending}
              onClick={() => dialog.current?.close()}
            >
              {t('cancel')}
            </button>
            <AdminActionButton
              icon={Trash2}
              pending={pending}
              pendingLabel={t('deletingProduct')}
              type="submit"
              className="btn btn-error"
            >
              {t('deleteCategory')}
            </AdminActionButton>
          </form>
        </div>
      </dialog>
    </>
  );
}
