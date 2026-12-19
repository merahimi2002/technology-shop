'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { CircleCheck, CircleAlert } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

const countdownClasses =
  'wrap-anywhere after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:rounded-full after:bg-[var(--toast-color)] rtl:after:origin-right ltr:after:origin-left motion-safe:after:animate-[toast-countdown_var(--toast-duration)_linear_forwards] group-data-[expanded=true]/notice:after:[animation-play-state:paused]';

export function Toaster({ duration = 4000, ...props }: ToasterProps) {
  const locale = useLocale();
  const t = useTranslations('common');

  // Keep the same Sonner instance when a native modal enters the top layer.
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = host.current;
    const parent = node?.parentElement;
    if (!node || !parent) return;
    const place = () => {
      const target = document.querySelector('dialog:modal') ?? parent;
      if (node.parentElement !== target) target.append(node);
    };
    place();

    document.addEventListener('toggle', place, true);
    document.addEventListener('close', place, true);
    return () => {
      document.removeEventListener('toggle', place, true);
      document.removeEventListener('close', place, true);
      if (node.parentElement !== parent) parent.append(node);
    };
  }, []);
  return (
    <div className="contents">
      <div ref={host} className="contents">
        <Sonner
          dir={locale === 'fa' ? 'rtl' : 'ltr'}
          position="top-center"
          className="inset-x-0! mx-auto! w-[min(48rem,calc(100%_-_1.5rem))]! transform-none!"
          duration={duration}
          containerAriaLabel={t('notifications')}
          icons={{
            error: (
              <CircleAlert size={24} className="m-0! text-error" aria-hidden />
            ),
            success: (
              <CircleCheck
                size={24}
                className="m-0! text-success"
                aria-hidden
              />
            ),
          }}
          toastOptions={{
            style: {
              '--toast-duration': String(duration) + 'ms',
            } as CSSProperties,
            classNames: {
              toast:
                'inset-x-0! mx-auto! w-max! max-w-full! font-sans! text-start! group/notice [--soft-toast:color-mix(in_oklab,var(--toast-color)_14%,var(--color-base-100))] bg-transparent! shadow-none! border-0! p-0! gap-2! justify-center! [&_[data-content]]:relative [&_[data-content]]:min-w-0 [&_[data-content]]:overflow-hidden [&_[data-content]]:rounded-[2rem] [&_[data-content]]:border [&_[data-content]]:border-[color-mix(in_oklab,var(--toast-color)_30%,transparent)] [&_[data-content]]:bg-[var(--soft-toast)] [&_[data-content]]:text-base-content [&_[data-content]]:px-3 sm:[&_[data-content]]:px-5 [&_[data-content]]:py-2 [&_[data-content]]:shadow-sm',
              icon: 'size-6! m-0!',
              success: '[--toast-color:var(--color-success)]',
              error: '[--toast-color:var(--color-error)]',
              title: countdownClasses,
            },
          }}
          {...props}
        />
      </div>
    </div>
  );
}
