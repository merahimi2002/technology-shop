'use client';

import { animateTexture } from './texture-motion';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import entry from './product-entry.module.css';

type Effect =
  'grid' | 'category' | 'product' | 'bestseller' | 'reading' | 'spotlight';
type Register = (node: HTMLElement | null) => void | (() => void);
const MotionContext = createContext<Register | null>(null);

export function useProductMotion() {
  return useContext(MotionContext);
}

function bindScroll(node: HTMLElement) {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const kind = node.dataset.homeReveal;
    if (kind === 'texture') return animateTexture(node);
    const art = node.querySelector('[data-reveal-art]');
    const image = kind === 'spotlight' ? art : art?.firstElementChild;
    const details = node.querySelectorAll('[data-reveal-detail]');
    const rings = node.querySelectorAll('[data-reveal-ring]');
    const index =
      kind === 'grid' || kind === 'category' || kind === 'product'
        ? Array.from(node.parentElement!.children).indexOf(node)
        : 0;
    const direction = node.matches(':dir(rtl)') ? 1 : -1;
    const side = node.closest<HTMLElement>('[data-showcase-side]')?.dataset
      .showcaseSide;
    const origin = side === 'end' ? -direction : direction;
    // The first third of the viewport passage introduces the content.
    // Keep the text still while the artwork continues to track the scroll.
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'power2.out' },
    });
    if (kind === 'cover') {
      const cover = node.querySelector('img');
      if (!cover) return;
      tl.fromTo(
        cover,
        { scale: 1.14, yPercent: 5 },
        { scale: 1.14, yPercent: -5, duration: 1, ease: 'none' },
      );
    } else if (kind === 'copy' || kind === 'comparison') {
      tl.from(node, {
        opacity: 0.8,
        ...(kind === 'copy' && { y: 14 }),
        duration: 1,
        ease: 'sine.inOut',
      });
    } else if (kind === 'thumbnail') {
      const photo = node.querySelector('img');
      if (!photo) return;
      tl.from(photo, {
        scale: 0.72,
        yPercent: 12,
        duration: 1,
        ease: 'sine.inOut',
      });
    } else if (kind === 'gallery') {
      if (art)
        tl.fromTo(
          art,
          { scale: 1, yPercent: 0 },
          { scale: 0.9, yPercent: -6, ease: 'sine.inOut', duration: 1 },
        );
      rings.forEach((ring, i) =>
        tl.to(ring, { yPercent: i ? -52 : 52, duration: 1, ease: 'none' }, 0),
      );
    } else if (kind === 'features' || kind === 'information') {
      const items =
        kind === 'features'
          ? node.children
          : node.querySelectorAll('[role="tab"]');
      if (!items.length) return;
      tl.from(items, {
        y: 18,
        opacity: 0.4,
        duration: 0.7,
        stagger: { amount: 0.3 },
        ease: 'sine.inOut',
      });
    } else if (kind === 'grid') {
      const card = node.querySelector('article');
      const beat = (index % 4) * 0.065;
      if (card)
        tl.from(
          card,
          {
            y: 56,
            scale: 0.91,
            transformOrigin: '50% 0%',
            opacity: 0.35,
            duration: 0.74,
            ease: 'sine.inOut',
          },
          beat,
        );
      if (image)
        tl.from(
          image,
          {
            scale: 1.18,
            yPercent: -10,
            duration: 1 - beat,
            ease: 'sine.inOut',
          },
          beat,
        );
      rings.forEach((ring, i) =>
        tl.from(ring, { yPercent: i ? -45 : 45, duration: 1, ease: 'none' }, 0),
      );
    } else if (kind === 'category') {
      const beat = Math.min(index, 7) * 0.022;
      tl.from(
        node,
        { opacity: 0.22, duration: 0.24, ease: 'sine.inOut' },
        beat,
      );
      if (image)
        tl.fromTo(
          image,
          { scale: 0.48, y: 32, x: direction * 16 },
          { scale: 1, y: 0, x: 0, duration: 0.28, ease: 'power2.inOut' },
          beat,
        );
      if (details.length)
        tl.from(details, { y: 9, opacity: 0, duration: 0.18 }, beat + 0.11);
      if (image)
        tl.to(
          image,
          { scale: 0.88, y: -6, duration: 0.22, ease: 'sine.inOut' },
          0.78,
        );
    } else if (kind === 'product' && side) {
      // Unfold the row from the banner without moving the snap targets.
      const card = node.querySelector('article');
      const order =
        side === 'end'
          ? node.parentElement!.children.length - 1 - index
          : index;
      const beat = Math.min(order, 3) * 0.09;
      if (card) {
        gsap.set(card, { transformPerspective: 1100 });
        tl.from(
          card,
          {
            transformOrigin: origin > 0 ? '100% 50%' : '0% 50%',
            rotationY: origin * 32,
            scale: 0.9,
            opacity: 0.28,
            duration: 0.72,
            ease: 'sine.inOut',
          },
          beat,
        );
      }
      if (image)
        tl.from(
          image,
          {
            xPercent: origin * 24,
            scale: 1.14,
            duration: 1 - beat,
            ease: 'sine.inOut',
          },
          beat,
        );
    } else if (kind === 'product') {
      const beat = Math.min(index, 4) * 0.032;
      // Keep the measured snap item stationary while the card rises inside it.
      const card = node.querySelector('article');
      if (card)
        tl.from(
          card,
          {
            y: 76,
            scale: 0.88,
            opacity: 0.32,
            transformOrigin: '50% 0%',
            duration: 0.3,
            ease: 'sine.inOut',
          },
          beat,
        );
      if (image) {
        tl.fromTo(
          image,
          { yPercent: -16, scale: 1.24 },
          {
            yPercent: 0,
            scale: 1,
            duration: 0.43 - beat,
            ease: 'sine.inOut',
          },
          beat,
        );
        tl.to(
          image,
          { yPercent: -13, scale: 0.92, duration: 0.57, ease: 'sine.inOut' },
          0.43,
        );
      }
      rings.forEach((ring, i) =>
        tl.fromTo(
          ring,
          { yPercent: i ? -35 : 45 },
          { yPercent: i ? 35 : -45, duration: 1, ease: 'none' },
          0,
        ),
      );
      if (details.length)
        tl.from(details, { y: 28, opacity: 0.2, duration: 0.19 }, beat + 0.095);
      const discount = node.querySelector('[data-reveal-discount]');
      if (discount)
        tl.from(discount, { yPercent: -105, duration: 0.16 }, beat + 0.14);
    } else if (kind === 'bestseller') {
      const rank = node.querySelector('[data-reveal-rank]');
      tl.from(node, { opacity: 0.36, duration: 0.32, ease: 'sine.inOut' }, 0);
      if (image) {
        tl.from(
          image,
          {
            xPercent: direction * 48,
            scale: 0.65,
            duration: 0.36,
            ease: 'sine.inOut',
          },
          0,
        );
        tl.fromTo(
          image,
          { yPercent: 8 },
          { yPercent: -8, duration: 1, ease: 'none' },
          0,
        );
      }
      if (rank) tl.from(rank, { yPercent: 90, opacity: 0, duration: 0.2 }, 0.1);
      if (details.length)
        tl.from(
          details,
          {
            x: -direction * 36,
            opacity: 0.25,
            duration: 0.27,
            ease: 'sine.inOut',
          },
          0.06,
        );
    } else {
      if (art)
        tl.fromTo(
          art,
          {
            clipPath: 'circle(10% at 50% 50%)',
            rotation: origin * 16,
            scale: 1.18,
          },
          {
            clipPath: 'circle(72% at 50% 50%)',
            rotation: 0,
            scale: 1,
            duration: 0.88,
            ease: 'sine.inOut',
          },
          0.06,
        );
      if (rings.length)
        tl.from(
          rings,
          { scale: 0.24, opacity: 0, duration: 1, ease: 'power2.out' },
          0,
        );
      if (details.length)
        tl.from(details, { y: 14, opacity: 0.2, duration: 0.48 }, 0);
    }
    const trigger = ScrollTrigger.create({
      animation: tl,
      trigger: node,
      start: kind === 'gallery' ? 'clamp(top 22%)' : 'top bottom',
      end:
        kind === 'gallery'
          ? 'bottom 14%'
          : [
                'grid',
                'features',
                'information',
                'copy',
                'comparison',
                'thumbnail',
              ].includes(kind ?? '')
            ? 'clamp(top 57%)'
            : side
              ? 'clamp(top 48%)'
              : 'bottom top',
      scrub: 0.18,
    });
    function settle() {
      trigger.kill();
      tl.revert();
    }
    node.addEventListener('focusin', settle, { once: true });
    return () => node.removeEventListener('focusin', settle);
  });
  return () => media.revert();
}

function revealReading(
  node: HTMLElement,
  delay: number,
  reduced: MediaQueryList,
) {
  const direction = node.matches(':dir(rtl)') ? 1 : -1;
  const art = node.querySelector('[data-reveal-art]');
  // Transform the inner artwork so the outer hover scale stays independent.
  const image = art?.firstElementChild;
  const timeline = gsap.timeline({
    delay,
    defaults: { duration: 0.72, ease: 'power3.out' },
  });
  const details = node.querySelectorAll('[data-reveal-detail]');
  timeline.from(node, { opacity: 0, y: 26 }, 0);
  if (art)
    timeline.fromTo(
      art,
      { clipPath: 'inset(0 0 100% 0 round 2.5rem)' },
      {
        clipPath: 'inset(0 0 0% 0 round 1.5rem)',
        duration: 0.8,
        ease: 'power3.inOut',
      },
      0,
    );
  if (image)
    timeline.from(
      image,
      { scale: 1.24, rotation: direction * 2, duration: 1.18 },
      0,
    );
  if (details.length)
    timeline.from(
      details,
      { y: 14, opacity: 0, stagger: 0.075, duration: 0.58 },
      0.38,
    );
  const light = node.querySelector('[data-reveal-light]');
  if (light)
    timeline.fromTo(
      light,
      { xPercent: direction * 110, opacity: 1 },
      { xPercent: -direction * 110, duration: 0.92, ease: 'power2.inOut' },
      0.16,
    );
  function cancel() {
    node.removeEventListener('focusin', cancel);
    reduced.removeEventListener('change', cancel);
    timeline.revert();
  }
  timeline.eventCallback('onComplete', cancel);
  node.addEventListener('focusin', cancel, { once: true });
  reduced.addEventListener('change', cancel, { once: true });
  return cancel;
}

export function HomeMotion({ children }: { children: ReactNode }) {
  const observer = useRef<IntersectionObserver | null>(null);
  const pending = useRef(new WeakMap<HTMLElement, { cancel?: () => void }>());
  const preview = useSkeletonPreview();
  useEffect(() => {
    // Streaming sections and skeleton replacements can move later triggers.
    const pages = document.querySelectorAll(
      '[data-storefront-home], [data-product-motion]',
    );
    if (!pages.length || preview) return;
    let timer: ReturnType<typeof setTimeout>;
    const resize = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    // App Router can retain a previous, hidden main during navigation.
    pages.forEach((page) => resize.observe(page));
    return () => {
      clearTimeout(timer);
      resize.disconnect();
    };
  }, [preview]);
  const register = useCallback<Register>(
    (node) => {
      if (!node || preview) return;
      if (node.dataset.homeReveal !== 'reading') return bindScroll(node);
      if (
        document.documentElement.hasAttribute('data-locale-moving') ||
        !('IntersectionObserver' in window)
      )
        return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (reduced.matches) return;
      const targets = pending.current;
      const io = (observer.current ??= new IntersectionObserver(
        (entries) => {
          // Only stagger siblings crossing the viewport together, in the same row.
          const groups = new Map<Element | null, number>();
          for (const change of entries) {
            const item = change.target as HTMLElement;
            const state = targets.get(item);
            if (!change.isIntersecting || !state) continue;
            io.unobserve(item);
            targets.delete(item);
            if (
              reduced.matches ||
              document.documentElement.hasAttribute('data-locale-moving') ||
              item.matches(':focus-within')
            )
              continue;
            const order = groups.get(item.parentElement) ?? 0;
            groups.set(item.parentElement, order + 1);
            state.cancel = revealReading(
              item,
              Math.min(order, 5) * 0.065,
              reduced,
            );
          }
        },
        { threshold: 0 },
      ));
      const state: { cancel?: () => void } = {};
      targets.set(node, state);
      io.observe(node);
      return () => {
        state.cancel?.();
        targets.delete(node);
        io.unobserve(node);
      };
    },
    [preview],
  );
  return <MotionContext value={register}>{children}</MotionContext>;
}

export function HomeTexture({ pattern }: { pattern: 'cubes' | 'halftone' }) {
  const register = useProductMotion();
  return (
    <div
      ref={register}
      aria-hidden
      data-home-reveal="texture"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-clip ${pattern === 'cubes' ? 'home-cubes' : 'home-halftone'}`}
    >
      <canvas className="size-full" />
    </div>
  );
}

export function ArticleBlock({
  as: Tag,
  children,
  className,
}: {
  as: 'div' | 'p' | 'h2';
  children: ReactNode;
  className: string;
}) {
  const register = useProductMotion();
  return (
    <Tag
      ref={register}
      data-home-reveal={Tag === 'div' ? 'cover' : 'copy'}
      className={className}
    >
      {children}
    </Tag>
  );
}

export function HomeItem({
  effect,
  delay,
  children,
  className,
}: {
  effect: Effect;
  delay?: number;
  children: ReactNode;
  className: string;
}) {
  const register = useContext(MotionContext);
  const Tag = effect === 'spotlight' ? 'div' : 'li';
  const fallback = (!register || effect === 'grid') && delay !== undefined;
  return (
    <Tag
      ref={register}
      data-home-reveal={effect}
      className={fallback ? entry.enter + ' ' + className : className}
      style={fallback ? { transitionDelay: delay + 'ms' } : undefined}
    >
      {children}
    </Tag>
  );
}
