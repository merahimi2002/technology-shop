'use client';
import { useCatalogMotion } from './use-catalog-motion';

import { AdminFrame } from './admin-page-frame';
import { useId, useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Trash2, Save } from 'lucide-react';
import { toast } from 'sonner';
import type { HomeSlide } from '@/generated/prisma/client';
import {
  deleteSlide,
  saveSlide,
} from '@/app/[locale]/admin/slider-products/actions';
import { slideImage } from '@/lib/home-slide';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { ImageEditor } from '@/components/ui/image-editor';

import { FormError } from '@/components/ui/form-error';
import { RequiredFieldLabel } from '@/components/store/required-field-label';
import { AdminActionButton } from './admin-action-button';
import { useRouter } from 'next/navigation';
export function SlideEditorSkeleton() {
  const t = useTranslations('sliderProducts');
  return (
    <AdminFrame
      title={t('title')}
      subtitle={t('subtitle')}
      label={t('title')}
      action={
        <div className="skeleton h-10 w-28 rounded-full motion-reduce:animate-none" />
      }
    >
      <div
        role="status"
        className="space-y-5 p-5 motion-reduce:[&_.skeleton]:animate-none"
      >
        <span className="sr-only">{t('loading')}</span>
        <div className="skeleton h-6 w-40" />
        <div className="skeleton size-36" />
        <div className="skeleton h-14" />
      </div>
    </AdminFrame>
  );
}
export function SlideEditor({
  sliderId,
  slide,
  slots,
  position,
}: {
  sliderId: string;
  slide?: HomeSlide;
  slots?: string;
  position: number;
}) {
  const formId = useId();
  const router = useRouter();
  const [pending, start] = useTransition();
  const t = useTranslations('sliderProducts');
  const a = useTranslations('adminProducts');
  const locale = useLocale();
  const [image, setImage] = useState<string | null>();
  const [error, setError] = useState('');
  const [confirming, confirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const skeletonPreview = useSkeletonPreview();
  const { ref: motionRef } = useCatalogMotion<HTMLFieldSetElement>(
    'editor',
    skeletonPreview,
  );
  if (skeletonPreview) return <SlideEditorSkeleton />;
  function submit(data?: FormData) {
    if (data) {
      if (image === null || (!slide && !image)) {
        setError(t('photoRequired'));
        return;
      }
      if (image)
        data.set(
          'image',
          new File(
            [Uint8Array.from(atob(image), (c) => c.charCodeAt(0))],
            'slide.png',
            { type: 'image/png' },
          ),
        );
    }
    setDeleting(!data);
    setError('');
    start(async () => {
      try {
        const result = data
          ? await saveSlide(slide?.id ?? null, data, slots, sliderId)
          : await deleteSlide(slide!.id, slots, sliderId);
        if (result === 'saved' || result === 'deleted') {
          toast.success(t(result));
          router.replace(
            '/' +
              locale +
              '/admin/slider-products?slider=' +
              encodeURIComponent(sliderId),
          );
        } else {
          setError(t(result));
          toast.error(t(result));
        }
      } catch {
        setError(t('error'));
        toast.error(t('error'));
      }
    });
  }
  return (
    <AdminFrame
      title={t(slide ? 'edit' : 'newSlide')}
      label={t('title')}
      subtitle={t('subtitle')}
      back={{
        href:
          '/' +
          locale +
          '/admin/slider-products?slider=' +
          encodeURIComponent(sliderId),
        label: t('back'),
      }}
      action={
        <AdminActionButton
          icon={Save}
          form={formId}
          type="submit"
          className="btn btn-soft btn-success rounded-full px-5"
          pending={pending && !deleting}
          disabled={pending || confirming}
          pendingLabel={a('saving')}
        >
          {a('save')}
        </AdminActionButton>
      }
    >
      <form
        id={formId}
        className="p-4 sm:p-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!pending && !confirming)
            submit(new FormData(event.currentTarget));
        }}
      >
        <fieldset
          ref={motionRef}
          disabled={pending}
          className="min-w-0 space-y-5 rounded-box border border-base-content/10 bg-base-100 p-4 sm:p-6"
        >
          <div className="flex flex-wrap items-start gap-8">
            <div className="space-y-3 text-sm font-medium">
              <RequiredFieldLabel>{t('photo')}</RequiredFieldLabel>
              <ImageEditor
                fileLabel={t('photo')}
                value={image}
                onChange={(value) => {
                  setImage(value);
                  setError('');
                }}
                image={slide ? slideImage(slide, true) : null}
                busy={pending}
                onInvalidFile={toast.error}
              />
            </div>
            <label className="fieldset">
              <span className="fieldset-legend">{t('position')}</span>
              <input
                type="number"
                name="position"
                min={1}
                defaultValue={slide?.position ?? position}
                className="input w-32"
              />
            </label>
          </div>
          <details
            className="collapse collapse-arrow border border-base-content/10 bg-base-200/40"
            open={
              slide
                ? Boolean(
                    slide.titleFa ||
                    slide.titleEn ||
                    slide.subtitleFa ||
                    slide.subtitleEn ||
                    slide.descriptionFa ||
                    slide.descriptionEn ||
                    slide.href,
                  )
                : undefined
            }
          >
            <summary className="collapse-title text-sm font-medium">
              {t('optional')}
            </summary>
            <div className="collapse-content">
              <div className="grid gap-5 md:grid-cols-2">
                {(locale === 'fa'
                  ? (['Fa', 'En'] as const)
                  : (['En', 'Fa'] as const)
                ).map((lang) => (
                  <div key={lang} className="min-w-0 space-y-2">
                    <p className="text-sm font-bold text-secondary">
                      {t(lang === 'Fa' ? 'fa' : 'en')}
                    </p>
                    {(
                      ['title', 'subtitle', 'description', 'button'] as const
                    ).map((field) => {
                      const key = `${field}${lang}` as const;
                      const props = {
                        name: key,
                        defaultValue: slide?.[key] ?? '',
                        dir: lang === 'Fa' ? 'rtl' : 'ltr',
                      };
                      return (
                        <label key={field} className="fieldset">
                          <span className="fieldset-legend">
                            {t(
                              field === 'title'
                                ? 'titleField'
                                : field === 'subtitle'
                                  ? 'subtitleField'
                                  : field,
                            )}
                          </span>
                          {field === 'description' ? (
                            <textarea
                              {...props}
                              className="textarea w-full"
                              maxLength={400}
                            />
                          ) : (
                            <input
                              {...props}
                              className="input w-full"
                              maxLength={
                                field === 'button'
                                  ? 50
                                  : field === 'title'
                                    ? 90
                                    : 100
                              }
                            />
                          )}
                        </label>
                      );
                    })}
                  </div>
                ))}
              </div>
              <label className="fieldset mt-3">
                <span className="fieldset-legend">{t('href')}</span>
                <input
                  className="input w-full"
                  dir="ltr"
                  name="href"
                  maxLength={1024}
                  defaultValue={slide?.href}
                />
              </label>
            </div>
          </details>
          {error && <FormError>{error}</FormError>}
          {slide && (
            <div className="flex flex-wrap items-center justify-end gap-3">
              {confirming ? (
                <>
                  <span className="text-sm">{t('confirm')}</span>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => confirm(false)}
                  >
                    {t('cancel')}
                  </button>
                  <AdminActionButton
                    type="button"
                    icon={Trash2}
                    className="btn btn-error"
                    pending={pending && deleting}
                    pendingLabel={t('remove')}
                    onClick={() => submit()}
                  >
                    {t('remove')}
                  </AdminActionButton>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-soft btn-error me-auto"
                  onClick={() => confirm(true)}
                >
                  {t('remove')}
                </button>
              )}
            </div>
          )}
        </fieldset>
      </form>
    </AdminFrame>
  );
}
