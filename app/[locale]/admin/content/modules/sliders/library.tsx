'use client';
import { useRef, useState, useTransition } from 'react';
import { useLocale, useTranslations, useFormatter } from 'next-intl';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GalleryHorizontal, Plus, Pencil } from 'lucide-react';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { RequiredFieldLabel } from '@/components/store/required-field-label';
import { ImagePreview } from '@/components/ui/image-preview';
import { AdminFrame } from '@/components/admin/admin-page-frame';
import { GradientButton } from '@/components/gradient-button';
import { DialogHeading, Backdrop } from '@/components/dialog-parts';
import { createSlider } from './actions';
type Row = {
  id: string;
  name: string;
  total: number;
  images: string[];
  draft: boolean;
};
export function SliderLibrary({ rows }: { rows?: Row[] }) {
  const preview = useSkeletonPreview();
  const loading = preview || !rows;
  const labels = useTranslations('sliderProducts');
  const t = useTranslations('builder'),
    locale = useLocale(),
    fmt = useFormatter(),
    router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const url = '/' + locale + '/admin/slider-products?slider=';
  return (
    <AdminFrame
      solid
      label={t('sliders')}
      title={t('sliders')}
      subtitle={t('modules')}
      titleBadge={
        loading ? (
          <span className="skeleton h-6 w-9 rounded-full motion-reduce:animate-none" />
        ) : (
          <span className="badge badge-soft badge-accent font-bold tabular-nums">
            {fmt.number(rows.length)}
          </span>
        )
      }
      action={
        loading ? (
          <div className="skeleton h-10 w-36 rounded-full motion-reduce:animate-none" />
        ) : (
          <GradientButton
            type="button"
            aria-haspopup="dialog"
            icon={<Plus />}
            onClick={() => {
              setError(false);
              dialog.current?.showModal();
            }}
          >
            {t('newSlider')}
          </GradientButton>
        )
      }
    >
      <ul
        aria-busy={loading}
        aria-label={loading ? labels('loading') : t('sliders')}
        className="grid w-full grid-cols-1 gap-3 p-3 sm:p-5 motion-reduce:[&_.skeleton]:animate-none"
      >
        {(rows ?? [null, null, null]).map((row, i) => {
          const item = loading ? null : row;
          return (
            <li
              key={row?.id ?? i}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border border-base-content/10 bg-base-100 p-2.5 shadow-sm transition-colors hover:border-accent/50 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] sm:gap-4 sm:p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                {item ? (
                  <>
                    <div className="hidden size-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent xl:grid">
                      <GalleryHorizontal size={21} aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold lg:text-base">
                        <Link
                          className="hover:text-primary"
                          title={item.name}
                          href={url + item.id}
                        >
                          {item.name}
                        </Link>
                      </h2>
                      <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-base-content/65">
                        {t('slideTotal', { count: fmt.number(item.total) })}
                        {item.draft && (
                          <span className="badge badge-soft badge-warning badge-xs">
                            {t('changes')}
                          </span>
                        )}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="skeleton hidden size-10 shrink-0 rounded-xl xl:block" />
                    <div className="w-full max-w-36 space-y-2">
                      <div className="skeleton h-4 w-full" />
                      <div className="skeleton h-3 w-1/2" />
                    </div>
                  </>
                )}
              </div>
              <div className="flex min-w-0 items-center justify-center gap-1 sm:gap-2">
                {!item ? (
                  Array.from({ length: row?.images.length || 3 }, (_, j) => (
                    <div
                      key={j}
                      className="skeleton h-10 w-14 min-w-0 rounded-xl sm:h-14 sm:w-20"
                    />
                  ))
                ) : item.images.length ? (
                  item.images.map((image) => (
                    <div
                      key={image}
                      className="h-10 w-14 min-w-0 overflow-hidden rounded-xl sm:h-14 sm:w-20 [&>span]:grid-rows-1 [&_img]:min-h-0"
                    >
                      <ImagePreview image={image} size={160} />
                    </div>
                  ))
                ) : (
                  <span className="text-sm text-base-content/60">
                    {t('emptySlider')}
                  </span>
                )}
              </div>
              {item ? (
                <Link
                  className="btn btn-soft btn-primary btn-circle justify-self-end sm:w-auto sm:rounded-full sm:px-4"
                  aria-label={t('edit') + ' – ' + item.name}
                  href={url + item.id}
                >
                  <Pencil size={16} />
                  <span className="hidden lg:inline">{t('edit')}</span>
                </Link>
              ) : (
                <div className="skeleton h-10 w-10 justify-self-end rounded-full lg:w-32" />
              )}
            </li>
          );
        })}
      </ul>
      <dialog
        className="modal"
        ref={dialog}
        aria-labelledby="create-slider"
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
      >
        <div className="modal-box">
          <DialogHeading id="create-slider" title={t('newSlider')} />
          <form
            className="mt-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (pending) return;
              const data = new FormData(e.currentTarget);
              setError(false);
              start(async () => {
                try {
                  const id = await createSlider(data);
                  if (!id) return setError(true);
                  dialog.current?.close();
                  router.push(url + id);
                } catch {
                  setError(true);
                }
              });
            }}
          >
            {(['nameFa', 'nameEn'] as const).map((key) => (
              <label key={key} className="block text-sm">
                <RequiredFieldLabel>{t(key)}</RequiredFieldLabel>
                <input
                  name={key}
                  required
                  maxLength={80}
                  dir={key === 'nameFa' ? 'rtl' : 'ltr'}
                  className="input mt-2 w-full"
                  disabled={pending}
                />
              </label>
            ))}
            {error && (
              <p role="alert" className="text-error">
                {t('failed')}
              </p>
            )}
            <div className="modal-action">
              <button
                type="button"
                disabled={pending}
                className="btn btn-ghost rounded-full"
                onClick={() => dialog.current?.close()}
              >
                {t('close')}
              </button>
              <GradientButton
                type="submit"
                disabled={pending}
                icon={
                  pending ? (
                    <span className="loading loading-spinner size-4" />
                  ) : (
                    <Plus />
                  )
                }
              >
                {t('createSlider')}
              </GradientButton>
            </div>
          </form>
        </div>
        {!pending && <Backdrop />}
      </dialog>
    </AdminFrame>
  );
}
