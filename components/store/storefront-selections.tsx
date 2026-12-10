'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { z } from 'zod';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { syncAccountSelections } from '@/app/[locale]/(store)/selection-actions';

export type StorefrontCollection = 'compare' | 'cart' | 'favorite';

export type StorefrontSelection = {
  href: string;
  name: string;
  image?: string | null;
  quantity?: number;
  variant?: { id: string; model: string; color?: string | null };
};

type StorefrontSelectionsValue = {
  pending: boolean;
  selections: Record<StorefrontCollection, StorefrontSelection[]>;
  toggle: (
    collection: StorefrontCollection,
    product: StorefrontSelection,
  ) => void;
  remove: (
    collection: StorefrontCollection,
    product: StorefrontSelection,
  ) => void;
  changeCartQuantity: (
    product: StorefrontSelection,
    delta: -1 | 1,
    stock: number,
  ) => void;
};

const StorefrontSelectionsContext =
  createContext<StorefrontSelectionsValue | null>(null);

const storageKey = 'tech-shop:product-selections:v1';
const changeEvent = 'tech-shop:product-selections-change';
const emptySelections: StorefrontSelectionsValue['selections'] = {
  compare: [],
  cart: [],
  favorite: [],
};
const selectionList = z.array(
  z.object({
    href: z.string().regex(/^\/(?:fa|en)\/products\/[^/?#\\]+$/),
    name: z.string(),
    image: z
      .string()
      .refine((path) => path.startsWith('/api/products/images/'))
      .nullish(),
    quantity: z.number().int().positive().safe().optional(),
    variant: z
      .object({
        id: z.string(),
        model: z.string(),
        color: z.string().nullish(),
      })
      .optional(),
  }),
);
const storedSelections = z.object({
  compare: selectionList,
  cart: selectionList,
  favorite: selectionList,
});
let volatileSnapshot: string | null = null;

function getSnapshot() {
  try {
    return volatileSnapshot ?? localStorage.getItem(storageKey);
  } catch {
    return volatileSnapshot;
  }
}

function subscribe(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) notify();
  }
  window.addEventListener(changeEvent, notify);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(changeEvent, notify);
    window.removeEventListener('storage', onStorage);
  };
}

function readSelections(snapshot: string | null) {
  if (!snapshot) return emptySelections;
  try {
    const result = storedSelections.safeParse(JSON.parse(snapshot));
    return result.success ? result.data : emptySelections;
  } catch {
    return emptySelections;
  }
}

function saveSelections(selections: StorefrontSelectionsValue['selections']) {
  const snapshot = JSON.stringify(selections);
  try {
    localStorage.setItem(storageKey, snapshot);
    volatileSnapshot = null;
  } catch {
    volatileSnapshot = snapshot;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function selectionPath(href: string) {
  return href.replace(/^\/(?:fa|en)(?=\/products\/)/, '');
}

export function selectionKey(
  collection: StorefrontCollection,
  product: StorefrontSelection,
) {
  const path = selectionPath(product.href);
  return collection === 'cart' && product.variant
    ? `${path}#${product.variant.id}`
    : path;
}

function accountTarget(
  collection: StorefrontCollection,
  product: StorefrontSelection,
) {
  return {
    collection,
    slug: decodeURIComponent(
      selectionPath(product.href).slice('/products/'.length),
    ),
    variantId: product.variant?.id,
    quantity: product.quantity,
  };
}

export function StorefrontSelections({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const guest = useMemo(() => readSelections(snapshot), [snapshot]);
  const { data: session, status } = useSession();
  const accountId = session?.user?.id;
  const locale = useLocale();
  const t = useTranslations('storeError');
  const [attempt, setAttempt] = useState(0);
  const [account, setAccount] = useState<{
    id: string;
    locale: string;
    items: typeof emptySelections | null;
  }>();
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const readyAccount =
    account?.id === accountId && account?.locale === locale
      ? account
      : undefined;
  const selections = accountId
    ? (readyAccount?.items ?? emptySelections)
    : guest;
  const pending =
    status === 'loading' ||
    Boolean(accountId && (!readyAccount?.items || saving));

  useEffect(() => {
    if (!accountId) return;
    let active = true;
    const savedSnapshot = getSnapshot();
    const local = readSelections(savedSnapshot);
    async function load(id: string) {
      try {
        const collections = ['cart', 'favorite', 'compare'] as const;
        const changes = collections.flatMap((collection) =>
          local[collection].map((item) => ({
            ...accountTarget(collection, item),
            operation: 'import',
          })),
        );
        let items = await syncAccountSelections(
          id,
          locale,
          changes.slice(0, 100),
        );
        for (let index = 100; items && index < changes.length; index += 100) {
          items = await syncAccountSelections(
            id,
            locale,
            changes.slice(index, index + 100),
          );
        }
        if (!active) return;
        if (items && changes.length && savedSnapshot === getSnapshot()) {
          const remaining = { ...local };
          for (const collection of collections) {
            const imported = new Set(
              items[collection].map((item) => selectionKey(collection, item)),
            );
            remaining[collection] = local[collection].filter((item) =>
              collection === 'cart' && !item.variant
                ? !items.cart.some(
                    (row) =>
                      selectionPath(row.href) === selectionPath(item.href),
                  )
                : !imported.has(selectionKey(collection, item)),
            );
          }
          saveSelections(remaining);
        }
        setAccount({ id, locale, items });
        setFailed(!items);
      } catch {
        if (active) {
          setAccount({ id, locale, items: null });
          setFailed(true);
        }
      }
    }
    void load(accountId);
    return () => {
      active = false;
    };
  }, [accountId, attempt, locale]);

  function updateAccount(
    collection: StorefrontCollection,
    product: StorefrontSelection,
    operation: 'toggle' | 'remove' | 'increase' | 'decrease',
  ) {
    if (!accountId || pending || busy.current) return;
    busy.current = true;
    setSaving(true);
    setFailed(false);
    void (async () => {
      try {
        const items = await syncAccountSelections(accountId, locale, [
          { ...accountTarget(collection, product), operation },
        ]);
        if (items)
          setAccount((previous) =>
            previous?.id === accountId && previous.locale === locale
              ? { id: accountId, locale, items }
              : previous,
          );
        else setFailed(true);
      } catch {
        setFailed(true);
      } finally {
        setSaving(false);
        busy.current = false;
      }
    })();
  }

  function toggle(
    collection: StorefrontCollection,
    product: StorefrontSelection,
  ) {
    if (accountId) return updateAccount(collection, product, 'toggle');
    if (pending) return;
    const previous = readSelections(getSnapshot());
    const key = selectionKey(collection, product);
    saveSelections({
      ...previous,
      [collection]: previous[collection].some(
        (item) => selectionKey(collection, item) === key,
      )
        ? previous[collection].filter(
            (item) => selectionKey(collection, item) !== key,
          )
        : [...previous[collection], product],
    });
  }

  function remove(
    collection: StorefrontCollection,
    product: StorefrontSelection,
  ) {
    if (accountId) return updateAccount(collection, product, 'remove');
    if (pending) return;
    const previous = readSelections(getSnapshot());
    const key = selectionKey(collection, product);
    saveSelections({
      ...previous,
      [collection]: previous[collection].filter(
        (item) => selectionKey(collection, item) !== key,
      ),
    });
  }

  function changeCartQuantity(
    product: StorefrontSelection,
    delta: -1 | 1,
    stock: number,
  ) {
    if (accountId)
      return updateAccount(
        'cart',
        product,
        delta > 0 ? 'increase' : 'decrease',
      );
    if (pending) return;
    if (stock < 1) return;
    const previous = readSelections(getSnapshot());
    const key = selectionKey('cart', product);
    saveSelections({
      ...previous,
      cart: previous.cart.map((item) =>
        selectionKey('cart', item) === key
          ? {
              ...item,
              quantity: Math.max(
                1,
                Math.min(stock, Math.min(stock, item.quantity ?? 1) + delta),
              ),
            }
          : item,
      ),
    });
  }

  return (
    <StorefrontSelectionsContext
      value={{ selections, toggle, remove, changeCartQuantity, pending }}
    >
      {accountId && failed && (
        <div
          className="alert alert-soft alert-error mx-auto my-2 w-fit max-w-full"
          role="status"
        >
          <span>{t('description')}</span>
          <button
            type="button"
            className="btn btn-soft btn-error btn-sm"
            onClick={() => {
              setFailed(false);
              setAttempt((previous) => previous + 1);
            }}
          >
            {t('retry')}
          </button>
        </div>
      )}
      {children}
    </StorefrontSelectionsContext>
  );
}

export function useStorefrontSelections() {
  const context = useContext(StorefrontSelectionsContext);
  if (!context)
    throw new Error('Storefront selections require their provider.');
  return context;
}
