'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import type { HomeArticle } from '@/generated/prisma/client';
import { articleFields, articleInput, newArticleInput } from '@/lib/articles';
import {
  createArticle,
  saveArticle,
} from '@/app/[locale]/admin/articles/actions';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { RequiredFieldLabel } from '@/components/store/required-field-label';
import { FormError } from '@/components/ui/form-error';
import { ImageEditor } from '@/components/ui/image-editor';
import { AdminActionButton } from './admin-action-button';
import entry from '@/components/store/product-entry.module.css';

type Article = Omit<HomeArticle, 'imagePath'> & { image: string };
export function ArticleDetailEditorSkeleton() {
  const t = useTranslations('articles');
  return (
    <div
      role="status"
      className="space-y-5 p-5 motion-reduce:[&_.skeleton]:animate-none"
    >
      <span className="sr-only">{t('loading')}</span>
      <div className="skeleton h-12 w-full max-w-sm" />
      <div className="skeleton aspect-3/2 w-48" />
      <div className="skeleton h-12" />
      <div className="skeleton h-60" />
    </div>
  );
}
export function ArticleDetailEditor({
  article,
  slots,
}: {
  article: Article;
  slots?: string;
}) {
  const router = useRouter();
  const base = '/' + useLocale() + '/admin/articles';
  const [pending, start] = useTransition();
  const preview = useSkeletonPreview();
  return (
    <div className="p-4 sm:p-5">
      {preview && <ArticleDetailEditorSkeleton />}
      <div hidden={preview}>
        <ArticleForm
          article={article}
          slots={slots}
          pending={pending}
          start={start}
          onCreated={(id) => router.replace(slots ? base : base + '/' + id)}
        />
      </div>
    </div>
  );
}

function ArticleForm({
  article,
  pending,
  start,
  onCreated,
  slots,
}: {
  article: Article;
  slots?: string;
  onCreated: (id: number) => void;
  pending: boolean;
  start: ReturnType<typeof useTransition>[1];
}) {
  const t = useTranslations('articles');
  const labels = useTranslations('adminProducts');
  const locale = useLocale();
  const [values, setValues] = useState(article);
  const [cover, setCover] = useState<string | null>();
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const parsed = (article.slot ? articleInput : newArticleInput).safeParse(
    values,
  );
  async function importBody(file: File, key: 'bodyFa' | 'bodyEn') {
    try {
      if (file.size > 120000 || !file.name.toLowerCase().endsWith('.txt'))
        throw Error();
      const text = new TextDecoder('utf-8', { fatal: true }).decode(
        await file.arrayBuffer(),
      );
      if (
        !text.trim() ||
        text.length > articleFields.body ||
        text.includes('\0')
      )
        throw Error();
      setValues((prev) => ({ ...prev, [key]: text }));
    } catch {
      toast.error(t('badFile'));
    }
  }
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        const missing = cover === null || (!article.slot && !cover);
        if (!parsed.success || missing) {
          setError(t(missing ? 'photoRequired' : 'invalid'));
          return;
        }
        const form = new FormData();
        for (const [key, value] of Object.entries(parsed.data))
          form.set(key, String(value));
        if (cover)
          form.set(
            'image',
            new File(
              [Uint8Array.from(atob(cover), (c) => c.charCodeAt(0))],
              'cover.webp',
              { type: 'image/webp' },
            ),
          );
        setError('');
        start(async () => {
          const result = await (article.slot ? saveArticle : createArticle)(
            form,
            slots,
          ).catch(() => 'error' as const);
          if (typeof result === 'number') {
            toast.success(t(slots ? 'draftSaved' : 'saved'));
            onCreated(result);
          } else if (result === 'saved') {
            toast.success(t(slots ? 'draftSaved' : 'saved'));
            if (slots) onCreated(article.slot);
          } else {
            setError(t(result));
            toast.error(t(result));
          }
        });
      }}
    >
      <fieldset
        disabled={pending}
        className="min-w-0 space-y-5 rounded-box border border-base-content/10 bg-base-100 p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 text-sm font-medium">
            <RequiredFieldLabel>{t('cover')}</RequiredFieldLabel>
            <ImageEditor
              landscape
              outputSize={1200}
              outputType="image/webp"
              fileLabel={t('cover')}
              image={article.image || null}
              value={cover}
              onChange={(value) => {
                setCover(value);
                setError('');
              }}
              onInvalidFile={toast.error}
              busy={pending}
            />
          </div>
          {article.slot > 0 && (
            <Link
              className="btn btn-sm btn-soft btn-primary"
              href={'/' + locale + '/articles/' + article.slot + '?draft=1'}
              target="_blank"
              rel="noopener"
            >
              {t('preview')}
            </Link>
          )}
        </div>
        <p className="text-sm leading-7 text-base-content/75">{t('help')}</p>
        <div className="grid gap-5 xl:grid-cols-2">
          {(locale === 'fa'
            ? (['Fa', 'En'] as const)
            : (['En', 'Fa'] as const)
          ).map((lang, index) => (
            <div
              key={lang}
              className={entry.enter + ' min-w-0 space-y-3'}
              style={{ transitionDelay: index * 80 + 'ms' }}
            >
              <h2 className="font-bold text-secondary">
                {t(lang === 'Fa' ? 'fa' : 'en')}
              </h2>
              {(['title', 'summary', 'body'] as const).map((field) => {
                const key = `${field}${lang}` as const;
                const id = article.slot + '-' + key;
                const issue = parsed.error?.issues.find(
                  (issue) => issue.path[0] === key,
                );
                const message =
                  issue?.code === 'too_big'
                    ? labels('validation.lengthLimit', {
                        max: articleFields[field],
                      })
                    : submitted && issue
                      ? t('required')
                      : null;
                const props = {
                  id,
                  required: true,
                  dir: lang === 'Fa' ? 'rtl' : 'ltr',
                  value: values[key],
                  'aria-invalid': Boolean(message),
                  'aria-describedby': message ? id + '-error' : undefined,
                  onChange: (
                    event: React.ChangeEvent<
                      HTMLInputElement | HTMLTextAreaElement
                    >,
                  ) => {
                    setValues({ ...values, [key]: event.target.value });
                    setError('');
                  },
                };
                return (
                  <div key={key} className="fieldset min-w-0">
                    <label htmlFor={id} className="fieldset-legend">
                      <RequiredFieldLabel>
                        {t(field === 'title' ? 'heading' : field)}
                      </RequiredFieldLabel>
                    </label>
                    {field === 'title' ? (
                      <input
                        {...props}
                        className="input w-full aria-invalid:input-error"
                      />
                    ) : (
                      <textarea
                        {...props}
                        rows={field === 'body' ? 14 : 3}
                        className="textarea w-full leading-7 aria-invalid:textarea-error"
                      />
                    )}
                    {message && (
                      <FormError id={id + '-error'}>{message}</FormError>
                    )}
                    {field === 'body' && (
                      <label className="mt-2 flex flex-wrap items-center gap-2">
                        {t('file')}
                        <input
                          type="file"
                          accept=".txt,text/plain"
                          className="file-input file-input-sm max-w-full"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            event.target.value = '';
                            if (file)
                              void importBody(
                                file,
                                lang === 'Fa' ? 'bodyFa' : 'bodyEn',
                              );
                          }}
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {error && <FormError>{error}</FormError>}
        <div className="flex justify-end border-t border-base-content/10 pt-5">
          <AdminActionButton
            className={
              slots
                ? 'btn btn-soft btn-success rounded-full'
                : 'btn btn-primary'
            }
            type="submit"
            pending={pending}
            pendingLabel={labels('saving')}
          >
            {slots ? labels('save') : t('publish')}
          </AdminActionButton>
        </div>
      </fieldset>
    </form>
  );
}
