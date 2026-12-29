'use client';
import { useTranslations } from 'next-intl';
import { ModalCloseButton } from './modal-close-button';
export function CloseButton() {
  const t = useTranslations();
  return <ModalCloseButton label={t('common.closeDialog')} />;
}
export function DialogHeading({ id, title }: { id: string; title: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 id={id} className="text-lg font-bold">
        {title}
      </h2>
      <CloseButton />
    </div>
  );
}
export function Backdrop() {
  const t = useTranslations();
  return (
    <form method="dialog" className="modal-backdrop">
      <button aria-label={t('common.closeDialog')}>{t('common.close')}</button>
    </form>
  );
}
