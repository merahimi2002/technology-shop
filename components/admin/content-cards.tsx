'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Pencil, Plus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import entry from '@/components/store/product-entry.module.css';

const grid = 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3';
export function ContentCardsSkeleton({ slides = false }: { slides?: boolean }) {
  const t = useTranslations(slides ? 'sliderProducts' : 'articles');
  return (
    <div role="status" className="p-5 motion-reduce:[&_.skeleton]:animate-none">
      <span className="sr-only">{t('loading')}</span>
      <div className="skeleton mb-5 ms-auto h-10 w-32" />
      <div className={grid}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="space-y-4">
            <div className="skeleton aspect-3/2 rounded-box" />
            <div className="skeleton h-6 w-4/5" />
            <div className="skeleton h-4" />
          </div>
        ))}
      </div>
    </div>
  );
}
type Card = {
  slot: number | string;
  position?: number;
  title: string;
  summary: string;
  image: string;
};
export function ContentCards({
  cards,
  slides = false,
  embedded = false,
}: {
  cards: Card[];
  embedded?: boolean;
  slides?: boolean;
}) {
  const t = useTranslations('articles');
  const s = useTranslations('sliderProducts');
  const base =
    '/' +
    useLocale() +
    (slides ? '/admin/slider-products/' : '/admin/articles/');
  if (useSkeletonPreview()) return <ContentCardsSkeleton slides={slides} />;
  return (
    <div className={embedded ? undefined : 'p-4 sm:p-5'}>
      {!embedded && (
        <div className="mb-5 flex justify-end">
          <Link href={base + 'new'} className="btn btn-primary">
            <Plus size={18} aria-hidden />
            {slides ? s('newSlide') : t('create')}
          </Link>
        </div>
      )}
      {slides && !cards.length && (
        <p className="text-sm text-base-content/65">{s('empty')}</p>
      )}
      <ul
        className={
          embedded
            ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2'
            : grid
        }
      >
        {cards.map((card, index) => (
          <li
            className={entry.enter + ' min-w-0'}
            key={card.slot}
            style={{ transitionDelay: Math.min(index, 5) * 50 + 'ms' }}
          >
            <Link
              href={base + card.slot}
              className="card group h-full overflow-hidden border border-base-content/10 bg-base-100 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              <figure className="relative aspect-3/2">
                <Image
                  fill
                  unoptimized
                  src={card.image}
                  alt=""
                  className={
                    (slides
                      ? 'object-contain p-4 bg-base-200/50 '
                      : 'object-cover ') +
                    'motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105'
                  }
                />
              </figure>
              <div className="card-body gap-3 p-5 text-start">
                <div className="flex items-center justify-between text-primary">
                  <span className="badge badge-soft badge-accent">
                    {slides
                      ? s('slide', { index: index + 1 })
                      : t('slot', { number: Number(card.slot) })}
                  </span>
                  <Pencil size={17} aria-hidden />
                </div>
                <h2 className="card-title text-base leading-7 wrap-anywhere group-hover:text-primary">
                  {card.title ||
                    (slides && s('position') + ' ' + card.position)}
                </h2>
                {card.summary && (
                  <p className="line-clamp-2 text-sm leading-6 wrap-anywhere text-base-content/70">
                    {card.summary}
                  </p>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
