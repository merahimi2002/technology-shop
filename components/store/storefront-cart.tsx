'use client';

import { ClipboardCheck, Minus, Plus, ReceiptText } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState, useTransition } from 'react';
import { readCartAvailability } from '@/app/[locale]/(store)/cart-actions';
import { GradientButton } from '@/components/gradient-button';
import { formatProductDiscount, formatProductPrice } from '@/lib/product-price';
import { StorefrontSelectionList } from './storefront-selection-list';
import {
  useStorefrontSelections,
  type StorefrontSelection,
} from './storefront-selections';

type Availability = NonNullable<
  Awaited<ReturnType<typeof readCartAvailability>>
>;

async function loadAvailability(key: string) {
  const ids = key ? key.split(',') : [];
  const requests = [];
  for (let index = 0; index < ids.length; index += 100) {
    requests.push(readCartAvailability(ids.slice(index, index + 100)));
  }
  try {
    const results = await Promise.all(requests);
    return results.some((result) => result === null)
      ? null
      : results.flatMap((result) => result ?? []);
  } catch {
    return null;
  }
}

export function StorefrontCart({ checkout = false }: { checkout?: boolean }) {
  const locale = useLocale();
  const t = useTranslations('cart');
  const currency = useTranslations('categories')('productToman');
  const originalPriceLabel = useTranslations('productDetails')('originalPrice');
  const retryLabel = useTranslations('storeError')('retry');
  const {
    selections: { cart },
    changeCartQuantity,
    pending: selectionsPending,
  } = useStorefrontSelections();
  const ids = [
    ...new Set(cart.flatMap((item) => (item.variant ? [item.variant.id] : []))),
  ]
    .sort()
    .join(',');
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<{
    ids: string;
    attempt: number;
    rows: Availability | null;
  }>();
  const [incrementFailed, setIncrementFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const result =
    response?.ids === ids && response.attempt === attempt
      ? response.rows
      : undefined;
  const offers = new Map(result?.map((row) => [row.id, row]));
  const zero = BigInt(0);
  function getPricedRow(item: StorefrontSelection) {
    const offer = item.variant && offers.get(item.variant.id);
    if (!offer) return null;
    const quantity = Math.min(item.quantity ?? 1, offer.stock);
    const unitPrice = BigInt(offer.price);
    const originalPrice = offer.originalPrice
      ? BigInt(offer.originalPrice)
      : unitPrice;
    return {
      offer,
      quantity,
      unitPrice,
      originalPrice,
      lineTotal: unitPrice * BigInt(quantity),
      savings:
        originalPrice > unitPrice
          ? (originalPrice - unitPrice) * BigInt(quantity)
          : zero,
    };
  }
  const { total, savings } = cart.reduce(
    (sum, item) => {
      const row = getPricedRow(item);
      if (row) {
        sum.total += row.lineTotal;
        sum.savings += row.savings;
      }
      return sum;
    },
    { total: zero, savings: zero },
  );
  const number = new Intl.NumberFormat(locale);

  useEffect(() => {
    let active = true;
    void loadAvailability(ids).then((rows) => {
      if (active) setResponse({ ids, attempt, rows });
    });
    return () => {
      active = false;
    };
  }, [ids, attempt]);

  function increase(item: StorefrontSelection, id: string) {
    setIncrementFailed(false);
    startTransition(async () => {
      const current = await loadAvailability(id);
      if (!current) {
        setIncrementFailed(true);
        return;
      }
      const offer = current[0];
      setResponse((previous) =>
        previous?.ids === ids && previous.attempt === attempt && previous.rows
          ? {
              ...previous,
              rows: [
                ...previous.rows.filter((row) => row.id !== id),
                ...current,
              ],
            }
          : previous,
      );
      if (offer) changeCartQuantity(item, 1, offer.stock);
    });
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]">
      <div className="min-w-0">
        <StorefrontSelectionList
          collection="cart"
          layout="cards"
          renderImageBadge={(item) => {
            const row = getPricedRow(item);
            if (!row) return null;
            const discount = formatProductDiscount(
              row.unitPrice,
              row.originalPrice,
              locale,
            );
            return (
              discount && (
                <span className="pointer-events-none absolute start-2 top-0 rounded-b-lg bg-linear-to-br from-[color-mix(in_srgb,var(--color-accent)_78%,black)] to-[color-mix(in_srgb,var(--color-accent)_44%,black)] px-2 py-1 text-center text-xs font-bold text-white">
                  {discount}
                </span>
              )
            );
          }}
          renderPrice={(item) => {
            const row = getPricedRow(item);
            if (!row) return null;
            return (
              <span className="flex min-w-0 max-w-[48%] shrink-0 flex-col items-end gap-1 text-end text-sm font-semibold wrap-anywhere tabular-nums">
                {row.originalPrice > row.unitPrice && (
                  <del className="text-xs font-medium text-base-content/65">
                    <span className="sr-only">{originalPriceLabel}</span>
                    <bdi>
                      {formatProductPrice(row.originalPrice, locale)} {currency}
                    </bdi>
                  </del>
                )}
                <span className="sr-only">{t('unitPrice')}</span>
                <bdi>
                  {formatProductPrice(row.unitPrice, locale)} {currency}
                </bdi>
              </span>
            );
          }}
          renderDetails={(item, removeButton) => {
            const row = getPricedRow(item);
            if (!row)
              return (
                <div className="mt-3 flex items-center justify-between gap-3">
                  {removeButton}
                  {result && (
                    <p className="text-sm text-error">{t('itemUnavailable')}</p>
                  )}
                </div>
              );
            const { offer, quantity, lineTotal } = row;
            const label = [item.name, item.variant?.model, item.variant?.color]
              .filter(Boolean)
              .join(' · ');

            return (
              <div className="rounded-box mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 bg-base-200/65 px-3 py-2.5 sm:px-4">
                <div className="flex items-center gap-2">
                  {offer.stock > 0 ? (
                    <div
                      className="inline-grid shrink-0 grid-cols-[2rem_minmax(2rem,auto)_2rem] items-center gap-0.5 rounded-full border border-base-300 bg-base-200 p-0.5"
                      role="group"
                      aria-label={t('quantity')}
                    >
                      <button
                        type="button"
                        className="btn btn-soft btn-error btn-circle size-8 min-h-0 p-0"
                        aria-label={t('decrease', { name: label })}
                        disabled={pending || selectionsPending || quantity <= 1}
                        onClick={() =>
                          changeCartQuantity(item, -1, offer.stock)
                        }
                      >
                        <Minus size={16} aria-hidden="true" />
                      </button>
                      <output className="px-1 text-center text-sm font-semibold tabular-nums">
                        {number.format(quantity)}
                      </output>
                      <button
                        type="button"
                        className="btn btn-soft btn-success btn-circle size-8 min-h-0 p-0"
                        aria-label={t('increase', { name: label })}
                        disabled={
                          pending ||
                          selectionsPending ||
                          quantity >= offer.stock
                        }
                        onClick={() => increase(item, offer.id)}
                      >
                        <Plus size={16} aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-sm text-error">
                      {t('itemUnavailable')}
                    </span>
                  )}
                  {removeButton}
                </div>
                {offer.stock > 0 && (
                  <span className="ms-auto text-base font-extrabold text-primary tabular-nums">
                    <span className="sr-only">{t('lineTotal')}</span>
                    <bdi>
                      {formatProductPrice(lineTotal, locale)} {currency}
                    </bdi>
                  </span>
                )}
              </div>
            );
          }}
        />
        {result === undefined && (
          <p className="mt-3 text-sm text-base-content/70" role="status">
            {t('loadingAvailability')}
          </p>
        )}
        {(result === null || incrementFailed) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="text-sm text-error" role="status">
              {t('availabilityError')}
            </p>
            <button
              type="button"
              className="btn btn-soft btn-primary btn-sm"
              onClick={() => {
                setIncrementFailed(false);
                setAttempt(attempt + 1);
              }}
            >
              {retryLabel}
            </button>
          </div>
        )}
      </div>
      <aside className="rounded-box order-first w-full border border-primary/20 bg-linear-to-br from-primary/10 via-base-100 to-secondary/10 p-5 shadow-sm sm:p-7 lg:sticky lg:top-44 lg:order-none">
        <h2 className="flex items-center gap-2 font-bold">
          <ReceiptText size={20} className="text-primary" aria-hidden="true" />
          {t('total')}
        </h2>
        <div
          className="mt-4 border-t border-primary/15 pt-4"
          aria-live="polite"
        >
          {result ? (
            <div className="space-y-1">
              {savings > zero && (
                <del className="block text-sm text-base-content/65 tabular-nums wrap-anywhere">
                  <span className="sr-only">{originalPriceLabel}</span>
                  <bdi>
                    {formatProductPrice(total + savings, locale)} {currency}
                  </bdi>
                </del>
              )}
              <bdi className="text-xl font-extrabold text-primary tabular-nums wrap-anywhere">
                {formatProductPrice(total, locale)} {currency}
              </bdi>
            </div>
          ) : result === undefined ? (
            <div
              aria-hidden="true"
              className="skeleton h-7 w-3/4 max-w-48 motion-reduce:animate-none"
            />
          ) : (
            <p className="text-sm text-base-content/70">
              {t('availabilityError')}
            </p>
          )}
          {savings > zero && (
            <div className="rounded-box mt-4 flex flex-wrap items-center justify-between gap-2 border border-success/20 bg-success/10 px-3 py-2 text-sm font-bold text-success">
              <span>{t('savings')}</span>
              <bdi className="tabular-nums">
                {formatProductPrice(savings, locale)} {currency}
              </bdi>
            </div>
          )}
        </div>
        {!checkout && (
          <GradientButton
            href={`/${locale}/checkout`}
            prefetch={false}
            icon={<ClipboardCheck />}
            className="mt-5 h-12 w-full"
          >
            {t('checkout')}
          </GradientButton>
        )}
      </aside>
    </div>
  );
}
