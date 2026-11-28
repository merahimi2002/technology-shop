'use client';

import Link from 'next/link';
import { LayoutGrid } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { Subtitle } from '@/components/subtitle';
import { Title } from '@/components/title';
import { ImagePreview } from '@/components/ui/image-preview';
import { NoImage } from '@/components/ui/no-image';

const photoSizeClass = 'size-18 shrink-0 sm:size-22 lg:size-26';

export function StorefrontCategorySection({
  children,
}: {
  children: ReactNode;
}) {
  const t = useTranslations('categories');
  return (
    <section
      aria-labelledby="storefront-categories-title"
      aria-describedby="storefront-categories-subtitle"
      className="mx-auto max-w-[90rem] px-5 pb-16 text-start sm:px-8 lg:px-16 lg:pb-24"
    >
      <header className="mb-6 sm:mb-8">
        <Subtitle
          id="storefront-categories-subtitle"
          icon={<LayoutGrid />}
          delay={0.52}
          className="mb-4 text-xs sm:mb-[27px] sm:text-sm"
        >
          {t('browseSubtitle')}
        </Subtitle>
        <Title id="storefront-categories-title" delay={0.58}>
          {t('browseTitle')}
        </Title>
      </header>
      {children}
    </section>
  );
}

export function StorefrontCategories({
  categories,
}: {
  categories?:
    { id: string; href: string; name: string; image: string | null }[] | null;
}) {
  const t = useTranslations();
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ id: number; x: number; scroll: number } | null>(null);
  const suppressClick = useRef(false);
  const loading = categories === undefined;
  const itemCount = categories?.length ?? (loading ? 8 : 0);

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

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    suppressClick.current = false;
    const list = event.currentTarget;
    if (
      loading ||
      event.pointerType !== 'mouse' ||
      event.button !== 0 ||
      list.scrollWidth <= list.clientWidth
    )
      return;

    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      scroll: list.scrollLeft,
    };
  }

  function dragTrack(event: PointerEvent<HTMLUListElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId || !(event.buttons & 1)) return;
    const delta = event.clientX - start.x;
    const list = event.currentTarget;

    if (!suppressClick.current) {
      if (Math.abs(delta) < 6) return;
      suppressClick.current = true;
      list.dataset.dragging = 'true';
      list.setPointerCapture(event.pointerId);
    }

    list.scrollLeft = start.scroll - delta;
  }

  function finishDrag(event: PointerEvent<HTMLUListElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  return (
    <div aria-busy={loading}>
      {loading && <p className="sr-only">{t('categories.loading')}</p>}
      {categories?.length === 0 && <p>{t('categories.empty')}</p>}
      {categories === null && <p>{t('categories.unavailable')}</p>}
      {(loading || Boolean(categories?.length)) && (
        <ul
          ref={track}
          id="storefront-category-track"
          className="grid w-full snap-x snap-mandatory auto-cols-20 grid-flow-col gap-2 overflow-x-auto overscroll-x-contain scroll-ps-1 px-1 py-2 select-none [scrollbar-width:none] data-[dragging]:snap-none sm:auto-cols-25 sm:gap-3 lg:auto-cols-30 lg:gap-4 pointer-fine:cursor-grab pointer-fine:data-[dragging]:cursor-grabbing pointer-fine:data-[dragging]:[&_a]:cursor-grabbing"
          onPointerDown={startDrag}
          onPointerMove={dragTrack}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onLostPointerCapture={finishDrag}
          onPointerLeave={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId))
              finishDrag(event);
          }}
          onDragStart={(event) => event.preventDefault()}
          onClickCapture={(event) => {
            if (event.detail && suppressClick.current) {
              event.preventDefault();
              event.stopPropagation();
              suppressClick.current = false;
            }
          }}
          aria-hidden={loading || undefined}
        >
          {loading &&
            Array.from({ length: 8 }, (_, index) => (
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
          {categories?.map((category) => (
            <li key={category.id} className="min-w-0 snap-start">
              <Link
                href={category.href}
                prefetch={false}
                className="btn btn-ghost group h-full w-full flex-col justify-start gap-2 rounded-box border-0 bg-transparent px-1 py-0 text-center whitespace-normal shadow-none hover:bg-transparent hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
              >
                <span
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
                <span className="w-full text-xs leading-snug font-medium wrap-anywhere sm:text-sm">
                  {category.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
