'use client';
import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { HomeSlide } from '@/generated/prisma/client';
import {
  deleteSlide,
  saveSlide,
} from '@/app/[locale]/admin/slider-products/actions';
import { localizedSlide, slideImage } from '@/lib/home-slide';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { ImageEditor } from '@/components/ui/image-editor';
import { ImagePreview } from '@/components/ui/image-preview';
import { FormError } from '@/components/ui/form-error';
import { RequiredFieldLabel } from '@/components/store/required-field-label';
import { AdminActionButton } from './admin-action-button';
import { HomeProductsSkeleton } from './home-products-editor';

export function SlideEditor({ slides }: { slides: HomeSlide[] }) {
  const t = useTranslations('sliderProducts');
  const locale = useLocale();
  const [id, select] = useState('');
  const [pending, start] = useTransition();
  const [revision, reset] = useState(0);
  const current = slides.find((item) => item.id === id);
  if (useSkeletonPreview()) return <HomeProductsSkeleton />;
  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-primary"
          disabled={pending}
          onClick={() => {
            select('');
            reset((n) => n + 1);
          }}
        >
          <Plus size={16} />
          {t('newSlide')}
        </button>
        {!slides.length && (
          <p className="text-sm text-base-content/65">{t('empty')}</p>
        )}
        {slides.map((slide, i) => (
          <button
            type="button"
            disabled={pending}
            key={slide.id}
            aria-pressed={slide.id === id}
            className="btn btn-soft h-auto max-w-full p-2 aria-pressed:btn-primary"
            onClick={() => select(slide.id)}
          >
            <span className="size-12 shrink-0">
              <ImagePreview image={slideImage(slide)} size={96} />
            </span>
            <span className="max-w-40 truncate">
              {localizedSlide(slide, locale).title ||
                t('slide', { index: i + 1 })}
            </span>
          </button>
        ))}
      </div>
      <SlideForm
        key={(current?.id ?? 'new') + ':' + revision}
        slide={current}
        position={(slides.at(-1)?.position ?? 0) + 1}
        pending={pending}
        start={start}
        done={() => {
          select('');
          reset((n) => n + 1);
        }}
      />
    </div>
  );
}

function SlideForm({
  slide,
  position,
  pending,
  start,
  done,
}: {
  slide?: HomeSlide;
  position: number;
  pending: boolean;
  start: ReturnType<typeof useTransition>[1];
  done: () => void;
}) {
  const t = useTranslations('sliderProducts');
  const a = useTranslations('adminProducts');
  const locale = useLocale();
  const [image, setImage] = useState<string | null>();
  const [error, setError] = useState('');
  const [confirming, confirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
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
          ? await saveSlide(slide?.id ?? null, data)
          : await deleteSlide(slide!.id);
        if (result === 'saved' || result === 'deleted') {
          toast.success(t(result));
          done();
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
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit(new FormData(event.currentTarget));
      }}
    >
      <fieldset
        disabled={pending}
        className="min-w-0 space-y-5 rounded-box border border-base-content/10 bg-base-100 p-4 sm:p-6"
      >
        <h2 className="font-semibold">{t(slide ? 'edit' : 'newSlide')}</h2>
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
              image={slide ? slideImage(slide) : null}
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
        <div className="flex flex-wrap items-center justify-end gap-3">
          {slide &&
            (confirming ? (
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
            ))}
          {!confirming && (
            <AdminActionButton
              type="submit"
              className="btn btn-primary"
              pending={pending && !deleting}
              pendingLabel={a('saving')}
            >
              {a('save')}
            </AdminActionButton>
          )}
        </div>
      </fieldset>
    </form>
  );
}
