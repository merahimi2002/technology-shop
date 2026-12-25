'use client';

import { Heart, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { readWishlistCards } from '@/app/[locale]/(store)/wishlist/actions';
import wishlistBanner from '@/public/products/tech-accessories-banner.webp';
import { CategoryBanner } from './category-banner';
import { CategoryProductsSkeleton } from './category-page-skeleton';
import { ProductCard } from './product-card';
import { productCardGrid } from './product-card-skeleton';
import { HomeItem } from './home-motion';
import productEntry from './product-entry.module.css';
import { StorefrontLoading, StorefrontReady } from './storefront-loading';
import {
  selectionPath,
  useStorefrontSelections,
  type StorefrontSelection,
} from './storefront-selections';

function WishlistCards({
  items,
  query,
}: {
  items: StorefrontSelection[];
  query: string;
}) {
  const locale = useLocale();
  const t = useTranslations();
  const { pending, remove } = useStorefrontSelections();
  const [cards, setCards] = useState<Awaited<
    ReturnType<typeof readWishlistCards>
  > | null>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const slugs = new URLSearchParams(query).getAll('slug');
    const requests = [];
    for (let i = 0; i < slugs.length; i += 50) {
      requests.push(readWishlistCards(locale, slugs.slice(i, i + 50)));
    }
    Promise.all(requests).then(
      (results) => {
        if (active) setCards(results.flat());
      },
      () => {
        if (active) setCards(null);
      },
    );
    return () => {
      active = false;
    };
  }, [attempt, locale, query]);

  const byHref = new Map(cards?.map((card) => [card.href, card]));
  return (
    <StorefrontLoading key={attempt} fallback={<CategoryProductsSkeleton />}>
      {cards !== undefined && (
        <StorefrontReady>
          {cards === null ? (
            <div className="alert alert-soft alert-error">
              <p>{t('storeError.description')}</p>
              <button
                type="button"
                className="btn btn-error btn-soft btn-sm"
                onClick={() => {
                  setCards(undefined);
                  setAttempt((value) => value + 1);
                }}
              >
                {t('storeError.retry')}
              </button>
            </div>
          ) : (
            <ul className={productCardGrid}>
              {items.map((item, index) => {
                const href = `/${locale}${selectionPath(item.href)}`;
                const card = byHref.get(href);
                const removeLabel = t('productSelections.removeProduct', {
                  name: card?.name ?? item.name,
                });
                return (
                  <HomeItem
                    effect="grid"
                    key={href}
                    className="relative min-w-0"
                    delay={Math.min(index, 5) * 55}
                  >
                    <ProductCard
                      {...(card ?? {
                        href,
                        name: item.name,
                        description: '',
                        category: '',
                        categorySlug: '',
                        currency: t('categories.productToman'),
                        soldOutLabel: t('comparison.unavailable'),
                      })}
                    />
                    {(!card || card.soldOutLabel) && (
                      <button
                        type="button"
                        className="btn btn-error btn-soft btn-square btn-sm absolute start-2 top-2 z-20"
                        aria-label={removeLabel}
                        title={removeLabel}
                        disabled={pending}
                        onClick={() => remove('favorite', item)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    )}
                  </HomeItem>
                );
              })}
            </ul>
          )}
        </StorefrontReady>
      )}
    </StorefrontLoading>
  );
}

export function StorefrontWishlist() {
  const locale = useLocale();
  const t = useTranslations();
  const { selections, pending } = useStorefrontSelections();
  const title = t('wishlist.title');
  const query = new URLSearchParams(
    selections.favorite.map(({ href }) => [
      'slug',
      selectionPath(href).slice('/products/'.length),
    ]),
  ).toString();

  return (
    <>
      <div className="mx-auto w-[calc(100%_-_64px)] [@media(max-width:1023px)]:w-[calc(100%_-_40px)]">
        <CategoryBanner
          locale={locale}
          title={title}
          label={t('brand.name')}
          description={t('wishlist.bannerDescription')}
          image={wishlistBanner}
          homeHref={`/${locale}`}
          homeLabel={t('brand.homeLabel')}
          breadcrumbsLabel={t('categories.breadcrumbs')}
          brandLabel={t('brand.name')}
        />
      </div>
      <section
        aria-label={title}
        className="mx-auto mt-6 max-w-[90rem] px-5 pb-16 text-start sm:px-8 lg:mt-8 lg:px-16 lg:pb-24"
      >
        {selections.favorite.length ? (
          <WishlistCards
            key={`${locale}:${query}`}
            items={selections.favorite}
            query={query}
          />
        ) : pending ? (
          <CategoryProductsSkeleton />
        ) : (
          <div
            className={`${productEntry.enter} rounded-box grid justify-items-center gap-3 border border-base-300 bg-base-100 p-8 text-center`}
          >
            <Heart size={30} aria-hidden="true" className="text-error" />
            <p>{t('wishlist.empty')}</p>
          </div>
        )}
      </section>
    </>
  );
}
