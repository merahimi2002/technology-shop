'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { renderLayout } from './render';
import { layoutSchema } from '@/lib/home-layout';
export function PreviewBridge() {
  const [view, setView] = useState<ReactNode>();
  const [busy, setBusy] = useState(true);
  const locale = useLocale(),
    t = useTranslations('builder');
  useEffect(() => {
    let serial = 0;
    function click(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      e.preventDefault();
      e.stopPropagation();
      const id = e.target.closest<HTMLElement>('[data-module]')?.dataset.module;
      if (id) parent.postMessage({ module: id }, location.origin);
    }
    async function receive(e: MessageEvent) {
      if (e.source !== parent || e.origin !== location.origin) return;
      if (typeof e.data?.focus === 'string') {
        const section = Array.from(
          document.querySelectorAll<HTMLElement>('[data-module]'),
        ).find((el) => el.dataset.module === e.data.focus);
        section?.firstElementChild?.scrollIntoView({ block: 'center' });
        return;
      }
      const parsed = layoutSchema.safeParse(e.data?.rows);
      if (!parsed.success) return;
      const request = ++serial;
      setBusy(true);
      try {
        const result = await renderLayout(parsed.data, locale);
        if (serial === request)
          setView(
            parsed.data.some((m) => m.visible) ? (
              result
            ) : (
              <p className="p-12">{t('empty')}</p>
            ),
          );
      } catch {
        if (serial === request)
          setView(<p role="alert">{t('previewError')}</p>);
      } finally {
        if (serial === request) setBusy(false);
      }
    }
    document.addEventListener('click', click, true);
    window.addEventListener('message', receive);
    parent.postMessage({ ready: true }, location.origin);
    return () => {
      serial++;
      document.removeEventListener('click', click, true);
      window.removeEventListener('message', receive);
    };
  }, [locale, t]);
  return (
    <>
      {busy && (
        <progress className="progress progress-primary fixed inset-x-0 top-0 z-50" />
      )}
      {view}
    </>
  );
}
