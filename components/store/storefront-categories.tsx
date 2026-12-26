'use client';
import { HomeItem } from './home-motion';

import Link from 'next/link';
import { LayoutGrid } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, type ReactNode } from 'react';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { Subtitle } from '@/components/subtitle';
import { Title } from '@/components/title';
import { ImagePreview } from '@/components/ui/image-preview';
import { NoImage } from '@/components/ui/no-image';
import { useHorizontalDrag } from './use-horizontal-drag';
import { StorefrontRetry } from './storefront-retry';

const photoSizeClass = 'size-18 shrink-0 sm:size-22 lg:size-26';

export function StorefrontCategorySection({
  children,
  title,
  suffix = '',
}: {
  children: ReactNode;
  title?: string;
  suffix?: string;
}) {
  const t = useTranslations('categories');
  return (
    <section
      aria-labelledby={'storefront-categories-title' + suffix}
      aria-describedby={'storefront-categories-subtitle' + suffix}
      className="mx-auto max-w-[90rem] px-5 pb-16 text-start sm:px-8 lg:px-16 lg:pb-24"
    >
      <header className="mb-6 sm:mb-8">
        <Subtitle
          id={'storefront-categories-subtitle' + suffix}
          icon={<LayoutGrid />}
          delay={0.52}
          className="mb-4 text-xs sm:mb-[27px] sm:text-sm"
        >
          {t('browseSubtitle')}
        </Subtitle>
        <Title id={'storefront-categories-title' + suffix} delay={0.58}>
          {title || t('browseTitle')}
        </Title>
      </header>
      {children}
    </section>
  );
}

export function StorefrontCategories({
  categories,
  suffix = '',
}: {
  suffix?: string;
  categories?:
    { id: string; href: string; name: string; image: string | null }[] | null;
}) {
  const t = useTranslations();
  const track = useRef<HTMLUListElement>(null);
  const skeletonPreview = useSkeletonPreview();
  const loading = categories === undefined || skeletonPreview;
  const trackDrag = useHorizontalDrag(loading);
  const itemCount = categories?.length || (loading ? 8 : 0);

  useEffect(() => {
    const list = track.current;
    const container = list?.parentElement;
    const card = list?.firstElementChild;
    if (!list || !container || !card) return;

    const updateWidth = () => {
      const styles = getComputedStyle(list);
      const gap = parseFloat(styles.columnGap);
      const start = parseFloat(styles.paddingInlineStart);
      const end = parseFloat(styles.paddingInlineEnd);
      const cardWidth = card.getBoundingClientRect().width;
      const step = cardWidth + gap;
      const available = container.clientWidth;
      const contentWidth = start + itemCount * step - gap + end;

      if (contentWidth <= available || step <= 0) {
        list.style.removeProperty('max-width');
        return;
      }

      const photoCenter = start + cardWidth / 2;
      const fullCards = Math.max(
        0,
        Math.floor((available - photoCenter) / step),
      );
      list.style.maxWidth = `${Math.min(available, fullCards * step + photoCenter)}px`;
    };

    const observer = new ResizeObserver(updateWidth);
    observer.observe(container);
    observer.observe(card);
    updateWidth();
    return () => observer.disconnect();
  }, [itemCount, loading]);

  return (
    <div aria-busy={loading}>
      {loading && <p className="sr-only">{t('categories.loading')}</p>}
      {!loading && categories?.length === 0 && <p>{t('categories.empty')}</p>}
      {!loading && categories === null && (
        <StorefrontRetry message={t('categories.unavailable')} />
      )}
      {(loading || Boolean(categories?.length)) && (
        <ul
          ref={track}
          id={'storefront-category-track' + suffix}
          className="grid w-full snap-x snap-mandatory auto-cols-20 grid-flow-col gap-2 overflow-x-auto overscroll-x-contain scroll-ps-1 px-1 py-2 select-none [scrollbar-width:none] data-[dragging]:snap-none sm:auto-cols-25 sm:gap-3 lg:auto-cols-30 lg:gap-4 pointer-fine:cursor-grab pointer-fine:data-[dragging]:cursor-grabbing pointer-fine:data-[dragging]:[&_a]:cursor-grabbing"
          {...trackDrag}
          aria-hidden={loading || undefined}
        >
          {loading &&
            Array.from({ length: itemCount }, (_, index) => (
              <li
                key={index}
                className="flex snap-start flex-col items-center gap-2"
              >
                <div
                  className={`skeleton ${photoSizeClass} rounded-full motion-reduce:animate-none`}
                />
                <div className="skeleton h-3 w-3/5 motion-reduce:animate-none" />
              </li>
            ))}
          {!loading &&
            categories?.map((category) => (
              <HomeItem
                effect="category"
                key={category.id}
                className="min-w-0 snap-start"
              >
                <Link
                  href={category.href}
                  prefetch={false}
                  className="btn btn-ghost group h-full w-full flex-col justify-start gap-2 rounded-box border-0 bg-transparent px-1 py-0 text-center whitespace-normal shadow-none hover:bg-transparent hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
                >
                  <span
                    data-reveal-art
                    className={`block ${photoSizeClass} rounded-full ring-1 ring-base-content/10 motion-safe:transition-transform motion-safe:group-hover:scale-[1.04] [&>span]:bg-base-200 [&>span]:bg-none`}
                    aria-hidden="true"
                  >
                    <ImagePreview
                      image={category.image}
                      size={208}
                      round
                      fallback={<NoImage size={208} />}
                    />
                  </span>
                  <span
                    data-reveal-detail
                    className="w-full text-xs leading-snug font-medium wrap-anywhere sm:text-sm"
                  >
                    {category.name}
                  </span>
                </Link>
              </HomeItem>
            ))}
        </ul>
      )}
    </div>
  );
}
