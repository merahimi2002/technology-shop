'use client';

import productEntry from '@/components/store/product-entry.module.css';
import { HomeMotion } from '@/components/store/home-motion';
import { useLocale, useTranslations } from 'next-intl';
import { PiShoppingCartLight } from 'react-icons/pi';
import { GradientButton } from '@/components/gradient-button';
import cartBanner from '@/public/products/tech-accessories-banner.webp';
import { CategoryBanner } from './category-banner';
import { StorefrontCart } from './storefront-cart';
import { useStorefrontSelections } from './storefront-selections';

export function StorefrontCartPage({
  checkout = false,
}: {
  checkout?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations();
  const { selections, pending } = useStorefrontSelections();
  const title = t(checkout ? 'cart.checkout' : 'cart.title');

  return (
    <main
      data-product-motion
      id="main-content"
      tabIndex={-1}
      className="w-full min-w-0 flex-1 py-6 outline-none lg:py-8"
    >
      <HomeMotion>
        <div className="mx-auto w-[calc(100%_-_64px)] [@media(max-width:1023px)]:w-[calc(100%_-_40px)]">
          <CategoryBanner
            locale={locale}
            title={title}
            label={t('brand.name')}
            description={t(
              checkout ? 'cart.checkoutDescription' : 'cart.bannerDescription',
            )}
            image={cartBanner}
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
          {selections.cart.length ? (
            <StorefrontCart checkout={checkout} />
          ) : pending ? (
            <p
              role="status"
              className="rounded-box border border-base-300 bg-base-100 p-5 text-sm text-base-content/70"
            >
              {t('cart.loadingAvailability')}
            </p>
          ) : (
            <div
              className={`${productEntry.enter} rounded-box grid justify-items-center gap-3 border border-base-300 bg-linear-to-br from-primary/8 via-base-100 to-secondary/8 p-8 text-center`}
            >
              <PiShoppingCartLight
                size={36}
                aria-hidden="true"
                className="text-primary"
              />
              <h2 className="font-bold">{t('cart.emptyTitle')}</h2>
              <p>{t('cart.emptyDescription')}</p>
              <GradientButton href={`/${locale}/products`}>
                {t('common.keepExploring')}
              </GradientButton>
            </div>
          )}
        </section>
      </HomeMotion>
    </main>
  );
}
