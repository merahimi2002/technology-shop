'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

export function StorefrontRetry({ message }: { message: string }) {
  const router = useRouter();
  const t = useTranslations('storeError');
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-3" aria-busy={pending}>
      <p role="status">{message}</p>
      <button
        type="button"
        className="btn btn-soft btn-primary btn-sm"
        disabled={pending}
        onClick={() => startTransition(() => router.refresh())}
      >
        {pending && (
          <span
            className="loading loading-spinner loading-xs motion-reduce:animate-none"
            aria-hidden="true"
          />
        )}
        {t('retry')}
      </button>
    </div>
  );
}
