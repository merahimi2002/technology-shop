'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useHorizontalDrag } from './use-horizontal-drag';

export function HomeProductCarousel({
  children,
  labelledBy = 'latest-products-title',
  trackClass,
  count,
}: {
  children: ReactNode;
  labelledBy?: string;
  trackClass: string;
  count: number;
}) {
  const t = useTranslations('adminProducts');
  const track = useRef<HTMLUListElement>(null);
  const drag = useHorizontalDrag();
  const [page, setPage] = useState({ index: 0, last: 0 });
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    function update() {
      if (!el?.firstElementChild) return;
      const step =
        el.firstElementChild.getBoundingClientRect().width +
        parseFloat(getComputedStyle(el).columnGap);
      if (!step) return;
      const max = el.scrollWidth - el.clientWidth;
      const offset = Math.abs(el.scrollLeft);
      const last = Math.ceil(Math.max(0, max - 1) / step);
      const index =
        offset >= max - 1
          ? last
          : Math.min(last - 1, Math.round(offset / step));
      setPage((prev) =>
        prev.index === index && prev.last === last ? prev : { index, last },
      );
    }
    const resize = new ResizeObserver(update);
    resize.observe(el);
    if (el.firstElementChild) resize.observe(el.firstElementChild);
    el.addEventListener('scroll', update);
    update();
    return () => {
      resize.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [count]);
  function move(index: number) {
    const el = track.current;
    if (!el?.firstElementChild) return;
    const step =
      el.firstElementChild.getBoundingClientRect().width +
      parseFloat(getComputedStyle(el).columnGap);
    el.scrollTo({
      left: step * index * (getComputedStyle(el).direction === 'rtl' ? -1 : 1),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  return (
    <>
      <ul
        ref={track}
        {...drag}
        aria-labelledby={labelledBy}
        className={trackClass}
      >
        {children}
      </ul>
      {page.last > 0 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            className="btn btn-circle btn-sm btn-soft btn-primary"
            aria-label={t('previousRecommendation')}
            disabled={page.index === 0}
            onClick={() => move(page.index - 1)}
          >
            <ChevronLeft size={18} aria-hidden className="rtl:rotate-180" />
          </button>
          <div aria-hidden className="flex items-center gap-1">
            {Array.from({ length: page.last + 1 }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full motion-safe:transition-all ${i === page.index ? 'w-6 bg-primary' : 'w-1.5 bg-base-content/20'}`}
              />
            ))}
          </div>
          <button
            type="button"
            className="btn btn-circle btn-sm btn-soft btn-primary"
            aria-label={t('nextRecommendation')}
            disabled={page.index === page.last}
            onClick={() => move(page.index + 1)}
          >
            <ChevronRight size={18} aria-hidden className="rtl:rotate-180" />
          </button>
        </div>
      )}
    </>
  );
}
