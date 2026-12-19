'use client';

import { useTranslations } from 'next-intl';

function FieldSkeleton({ multiline = false }: { multiline?: boolean }) {
  return (
    <div className="fieldset min-w-0">
      <div className="fieldset-legend">
        <span className="skeleton h-4 w-20" />
      </div>
      <div
        className={
          multiline
            ? 'skeleton h-32 rounded-field'
            : 'skeleton h-10 rounded-field'
        }
      />
    </div>
  );
}

export function ProductEditorSkeleton({
  variantCount = 1,
  imageCount = 0,
  recommendationCount,
}: {
  variantCount?: number;
  imageCount?: number;
  recommendationCount?: number;
}) {
  const t = useTranslations('adminProducts');

  return (
    <div
      role="status"
      aria-busy="true"
      className="p-4 motion-reduce:[&_.skeleton]:animate-none sm:p-5"
    >
      <span className="sr-only">{t('loading')}</span>
      <div aria-hidden="true">
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-box border border-base-content/10 p-4 sm:p-5">
          <div className="skeleton size-16 sm:size-20" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="skeleton h-5 w-16" />
            <div className="skeleton h-6 w-56 max-w-full" />
            <div className="skeleton h-4 w-24" />
          </div>
          <div className="skeleton h-8 w-full sm:h-12 sm:w-32" />
        </div>
        <div className="mb-5 rounded-box border border-base-content/10 p-4 sm:p-5">
          <div className="skeleton h-9 w-24" />
          <div className="skeleton my-2 h-5 w-64 max-w-full" />
          <div className="flex flex-wrap gap-3">
            {Array.from({ length: imageCount }, (_, index) => (
              <div
                key={index}
                className="grid justify-items-center gap-2 rounded-box border border-base-content/10 p-3"
              >
                <div className="skeleton h-6 w-full rounded-field" />
                <div className="flex gap-1">
                  <span className="skeleton size-8 rounded-full" />
                  <span className="skeleton size-8 rounded-full" />
                </div>
                <span className="skeleton size-16 rounded-box sm:size-24" />
              </div>
            ))}
            <div className="skeleton min-h-36 w-[5.625rem] rounded-box sm:min-h-44 sm:w-[7.625rem]" />
          </div>
        </div>
        <div className="rounded-box border border-base-content/10 p-4 sm:p-5">
          <div className="skeleton mb-3 h-9 w-40" />
          <div className="grid gap-x-4 md:grid-cols-3">
            <FieldSkeleton />
            <FieldSkeleton />
            <FieldSkeleton />
          </div>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <FieldSkeleton />
            <div className="fieldset min-w-0">
              <div className="fieldset-legend">
                <span className="skeleton h-4 w-20" />
              </div>
              <div className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-2">
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="skeleton size-5 rounded-full" />
                    <span className="skeleton h-3 w-12" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(15rem,2fr)_3fr]">
            <div className="skeleton h-44 rounded-box" />
            <div className="skeleton h-44 rounded-box" />
            <div className="skeleton h-16 rounded-box lg:col-span-2" />
          </div>
          <div className="mt-4 flex min-h-10 flex-wrap items-center gap-3">
            <div className="skeleton h-9 w-24" />
            <div className="skeleton h-5 w-28" />
          </div>
        </div>
        <div className="mt-5 grid gap-4 rounded-box border border-base-content/10 p-4 sm:p-5 lg:grid-cols-2">
          <FieldSkeleton multiline />
          <FieldSkeleton multiline />
        </div>
        <div className="mt-5 min-w-0 rounded-box border border-base-content/10 p-4 sm:p-5">
          <div className="skeleton mb-3 h-9 w-44 max-w-full" />
          <div className="max-w-96">
            <FieldSkeleton />
          </div>
          {recommendationCount !== undefined && (
            <>
              <div className="my-2 space-y-2">
                {Array.from({ length: recommendationCount }, (_, index) => (
                  <div key={index} className="skeleton h-16 rounded-box" />
                ))}
              </div>
              <div className="skeleton mt-4 h-8 w-64 max-w-full" />
              <div className="flex gap-3 overflow-hidden py-4">
                {Array.from({ length: 6 }, (_, index) => (
                  <div
                    key={index}
                    className="skeleton h-44 w-36 shrink-0 rounded-box sm:h-48 sm:w-44"
                  />
                ))}
              </div>
            </>
          )}
        </div>
        <div className="skeleton mt-5 h-6 w-20" />
        <div className="my-2 flex h-6 items-center">
          <span className="skeleton h-3 w-96 max-w-full" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: variantCount }, (_, index) => (
            <fieldset
              key={index}
              className="rounded-box border border-base-content/10 bg-base-200/40 p-3"
            >
              <div className="mb-3 flex items-center gap-3 border-b border-base-content/10 pb-3">
                <span className="skeleton size-9 rounded-field" />
                <span className="skeleton h-5 w-20" />
                <span className="skeleton ms-auto h-5 w-12 rounded-full" />
              </div>
              <div className="grid gap-x-4 gap-y-1 sm:grid-cols-3">
                {Array.from({ length: 9 }, (_, field) => (
                  <FieldSkeleton key={field} />
                ))}
              </div>
              <div className="skeleton mt-4 h-16 rounded-box" />
            </fieldset>
          ))}
        </div>
        <div className="skeleton mt-3 h-8 w-28 rounded-field" />
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <span className="skeleton h-10 w-24 rounded-full" />
          <span className="skeleton h-10 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}
