'use client';
import { useState, useTransition, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Eye, Save } from 'lucide-react';
import { BsRocketTakeoff } from 'react-icons/bs';
import { AdminFrame } from './admin-page-frame';
import { AdminActionButton } from './admin-action-button';
import { GradientButton } from '@/components/gradient-button';
import { cn } from '@/lib/utils';
const previewRoutes = {
  readings: 'readings-preview',
  showcase: 'showcase-preview',
  bestSellers: 'best-sellers-preview',
  homeProducts: 'latest-products-preview',
  homeCategories: 'home-categories-preview',
} as const;
export function PublicationFrame({
  sliderName,
  namespace,
  serialized,
  invalid,
  hasDraft,
  submit,
  beforePreview,
  children,
}: {
  sliderName?: string;
  namespace: keyof typeof previewRoutes | 'sliderProducts';
  serialized: string;
  invalid: boolean;
  hasDraft: boolean;
  submit: (
    action: 'save' | 'publish',
  ) => Promise<'saved' | 'invalid' | 'error'>;
  children: ReactNode;
  beforePreview?: (pending: boolean) => ReactNode;
}) {
  const slider = namespace === 'sliderProducts';
  const builder = useTranslations('builder');
  const t = useTranslations('showcase');
  const section = useTranslations(namespace);
  const labels = useTranslations('adminProducts');
  const locale = useLocale();
  const [pending, start] = useTransition();
  const [operation, setOperation] = useState<'save' | 'publish'>('save');
  const [last, setLast] = useState({ serialized, draft: hasDraft });
  const status =
    invalid || last.serialized !== serialized
      ? 'unsaved'
      : last.draft
        ? 'draft'
        : 'live';
  function save(action: 'save' | 'publish') {
    if (invalid || pending) return;
    setOperation(action);
    start(async () => {
      try {
        const result = await submit(action);
        if (result === 'saved') {
          setLast({ serialized, draft: !slider && action === 'save' });
          toast.success(
            slider
              ? builder('sliderSaved')
              : action === 'save'
                ? t('saved')
                : section('published'),
          );
        } else toast.error(section(result));
      } catch {
        toast.error(section('error'));
      }
    });
  }
  const saving = pending && operation === 'save';
  const publishing = pending && operation === 'publish';
  const spinner = (
    <span
      aria-hidden
      className="loading loading-spinner size-4 motion-reduce:animate-none"
    />
  );
  return (
    <AdminFrame
      label={section('title')}
      title={sliderName || section('title')}
      back={
        sliderName
          ? {
              href: '/' + locale + '/admin/content/modules/sliders',
              label: section('title'),
            }
          : undefined
      }
      titleBadge={
        <span
          role="status"
          className={cn(
            'badge badge-soft shrink-0',
            status === 'live'
              ? 'badge-success'
              : status === 'draft'
                ? 'badge-info'
                : 'badge-warning',
          )}
        >
          {slider
            ? builder(status === 'live' ? 'sliderSaved' : 'changes')
            : t(status)}
        </span>
      }
      subtitle={section('subtitle')}
      action={
        <div className="flex max-w-full flex-wrap items-center gap-2 max-sm:[&>*]:btn-sm">
          {beforePreview?.(pending)}
          {!slider && (
            <a
              className="btn btn-soft btn-primary rounded-full"
              aria-disabled={invalid || pending}
              href={
                invalid || pending
                  ? undefined
                  : `/${locale}/${previewRoutes[namespace]}?selection=${encodeURIComponent(serialized)}`
              }
              target="_blank"
              rel="noopener noreferrer"
              title={t('previewHint')}
            >
              <Eye size={17} aria-hidden />
              {t('preview')}
            </a>
          )}
          <AdminActionButton
            icon={slider ? Save : undefined}
            type="button"
            className="btn btn-soft btn-success rounded-full px-5"
            pending={saving}
            pendingLabel={labels('saving')}
            disabled={invalid || pending}
            onClick={() => save('save')}
          >
            {t('save')}
          </AdminActionButton>
          {!slider && (
            <GradientButton
              type="button"
              icon={
                publishing ? (
                  spinner
                ) : (
                  <BsRocketTakeoff className="ltr:rotate-180" />
                )
              }
              aria-busy={publishing}
              aria-label={publishing ? t('publishing') : undefined}
              disabled={invalid || pending}
              onClick={() => save('publish')}
            >
              {t('publish')}
            </GradientButton>
          )}
        </div>
      }
    >
      <fieldset className="min-w-0" disabled={pending}>
        {children}
      </fieldset>
    </AdminFrame>
  );
}
