'use client';

function holdVisual(element: HTMLElement, zIndex: string) {
  const bounds = element.getBoundingClientRect();
  const snapshot = element.cloneNode(true) as HTMLElement;
  snapshot.removeAttribute('data-category-banner-locale');
  snapshot.removeAttribute('data-store-header-locale');
  snapshot.querySelectorAll<HTMLElement>('[id]').forEach((node) => {
    if (!node.closest('svg')) node.removeAttribute('id');
  });
  snapshot.setAttribute('aria-hidden', 'true');
  snapshot.inert = true;
  const styles = getComputedStyle(element);
  snapshot.dir = styles.direction;
  Object.assign(snapshot.style, {
    position: 'absolute',
    top: `${bounds.top + window.scrollY}px`,
    left: `${bounds.left + window.scrollX}px`,
    width: `${bounds.width}px`,
    height: `${bounds.height}px`,
    margin: '0',
    fontFamily: styles.fontFamily,
    pointerEvents: 'none',
    zIndex,
  });
  document.body.append(snapshot);
  return snapshot;
}

export function holdCategoryBanner(locale: 'fa' | 'en') {
  const banner = Array.from(
    document.querySelectorAll<HTMLElement>(
      'main [data-category-banner-locale]',
    ),
  ).find(
    (element) => !element.closest('[inert]') && element.getClientRects().length,
  );
  if (!banner) return;
  const snapshot = holdVisual(banner, '20');

  return new Promise<void>((resolve) => {
    const finish = () => {
      observer.disconnect();
      document.removeEventListener('load', check, true);
      window.clearTimeout(timeout);
      snapshot.remove();
      resolve();
    };
    const check = () => {
      if (document.documentElement.lang !== locale) return;
      const banners = document.querySelectorAll<HTMLElement>(
        `main [data-category-banner-locale="${locale}"]`,
      );
      for (const next of banners) {
        const image = next.querySelector('img');
        if (
          !next.closest('[inert]') &&
          next.getClientRects().length &&
          image?.complete &&
          image.naturalWidth
        ) {
          finish();
          return;
        }
      }
    };
    const observer = new MutationObserver(check);
    const timeout = window.setTimeout(finish, 1500);
    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['lang', 'hidden', 'inert', 'style'],
    });
    document.addEventListener('load', check, true);
  });
}

const selector =
  '.hero-copy-slot, .hero-stage, .hero-bottom, .brand-link, .header-nav, .header-actions, [data-locale-motion]';
let pending:
  | {
      positions: { node: HTMLElement; rect: DOMRect }[];
      reduced: boolean;
      resolve: () => void;
      header?: HTMLElement;
      headerTimeout?: number;
    }
  | undefined;

export function prepareLocaleMotion(reduced: boolean) {
  document.documentElement.dataset.localeMoving = 'true';
  return new Promise<void>((resolve) => {
    pending = {
      positions: Array.from(document.querySelectorAll<HTMLElement>(selector))
        .map((node) => ({ node, rect: node.getBoundingClientRect() }))
        .filter(({ rect }) => rect.width && rect.height),
      reduced,
      resolve,
    };
    const header = Array.from(
      document.querySelectorAll<HTMLElement>('[data-store-header-locale]'),
    ).find((node) => node.getClientRects().length);
    if (header) {
      pending.header = holdVisual(header, '31');
      const current = pending;
      pending.headerTimeout = window.setTimeout(() => {
        if (pending === current) settleLocaleMotion();
      }, 1500);
    }
  });
}

/** Called after React commits the translated content and document direction. */
export function finishLocaleMotion() {
  const snapshot = pending;
  if (snapshot?.header) {
    const selector = `[data-store-header-locale="${document.documentElement.lang}"]`;
    const waitForHeader = () => {
      if (pending !== snapshot) return;
      if (
        !Array.from(document.querySelectorAll(selector)).some(
          (node) => node.getClientRects().length,
        )
      ) {
        requestAnimationFrame(waitForHeader);
        return;
      }
      settleLocaleMotion();
    };
    waitForHeader();
    return;
  }
  settleLocaleMotion();
}

function settleLocaleMotion() {
  const snapshot = pending;
  pending = undefined;
  if (!snapshot) return;
  snapshot.header?.remove();
  window.clearTimeout(snapshot.headerTimeout);
  const animations: Animation[] = [];
  if (!snapshot.reduced) {
    const replacements = new Map<string, HTMLElement>();
    for (const node of document.querySelectorAll<HTMLElement>(
      '[data-locale-motion]',
    )) {
      const key = node.dataset.localeMotion;
      const header = node.closest<HTMLElement>('[data-store-header-locale]');
      if (
        key &&
        node.getClientRects().length &&
        (!header ||
          header.dataset.storeHeaderLocale === document.documentElement.lang)
      ) {
        replacements.set(key, node);
      }
    }
    const offsets = new Map(
      snapshot.positions.map(({ node, rect }) => {
        const key = node.dataset.localeMotion;
        if (key) node = replacements.get(key) ?? node;
        const next = node.getBoundingClientRect();
        return [
          node,
          {
            x: rect.left - next.left,
            y: rect.top - next.top,
            visible: Boolean(rect.width && next.width),
          },
        ] as const;
      }),
    );
    for (const [node, offset] of offsets) {
      if (!offset.visible || !node.isConnected) continue;
      // A nested target already travels with its animated ancestor.
      let ancestor = node.parentElement;
      while (ancestor && !offsets.get(ancestor)?.visible)
        ancestor = ancestor.parentElement;
      const parentOffset = ancestor ? offsets.get(ancestor) : undefined;
      const x = offset.x - (parentOffset?.x ?? 0);
      const y = offset.y - (parentOffset?.y ?? 0);
      if (Math.abs(x) + Math.abs(y) < 1) continue;
      animations.push(
        node.animate(
          [
            { transform: `translate(${x}px, ${y}px)` },
            ...(Math.abs(x) > 100 &&
            (node.matches('.hero-stage') || node.matches('.hero-copy-slot'))
              ? [
                  {
                    transform: `translate(${x * 0.5}px, ${y * 0.5 + (node.matches('.hero-stage') ? 110 : -90)}px)`,
                    offset: 0.5,
                  },
                ]
              : []),
            { transform: 'translate(0px, 0px)' },
          ],
          { duration: 620, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' },
        ),
      );
    }
  }
  void Promise.allSettled(
    animations.map((animation) => animation.finished),
  ).then(() => {
    animations.forEach((animation) => animation.cancel());
    delete document.documentElement.dataset.localeMoving;
    snapshot.resolve();
  });
}
