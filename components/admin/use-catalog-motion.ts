'use client';
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

function animateCatalog(grid: HTMLElement, previous: DOMRect[]) {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const cards = Array.from(grid.children).filter(
      (child) => !child.matches('legend, [hidden], input[type=hidden]'),
    );
    const bounds = cards.map((card) => card.getBoundingClientRect());
    const timeline = gsap.timeline();
    cards.forEach((card, index) => {
      const before = previous[index];
      const after = bounds[index];
      const start = before ? 0 : Math.min(index - previous.length, 5) * 0.065;
      if (before && after.width && after.height) {
        // Match the visible position even if the last transition was interrupted.
        timeline.from(
          card,
          {
            x: before.left - after.left + (before.width - after.width) / 2,
            y: before.top - after.top + (before.height - after.height) / 2,
            scaleX: before.width / after.width,
            scaleY: before.height / after.height,
            duration: 0.55,
            ease: 'power3.inOut',
            clearProps: 'transform',
          },
          0,
        );
      } else {
        timeline.from(
          card,
          {
            opacity: 0,
            y: 28,
            scale: 0.965,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          start,
        );
        const cover = card.querySelector('[data-catalog-cover]');
        if (cover) {
          timeline.fromTo(
            cover,
            { clipPath: 'inset(0 0 100% 0 round 1rem)' },
            {
              clipPath: 'inset(0 0 0% 0 round 1rem)',
              duration: 0.58,
              ease: 'power3.inOut',
              clearProps: 'clipPath',
            },
            start + 0.04,
          );
        }
      }
      const preview = card.querySelector('[data-catalog-preview]');
      if (preview) {
        timeline.fromTo(
          preview,
          {
            scale: before ? 0.94 : 0.68,
            rotation: (grid.matches(':dir(rtl)') ? 1 : -1) * (before ? 12 : 22),
          },
          {
            scale: 1,
            rotation: 0,
            force3D: false,
            duration: 0.62,
            ease: 'back.out(0.85)',
            clearProps: 'transform',
          },
          start + 0.06,
        );
      }
    });
  });
  return () => media.revert();
}

export function useCatalogMotion<T extends HTMLElement>(
  layout: string | number,
  skeleton: boolean,
) {
  const ref = useRef<T>(null);
  const previous = useRef<DOMRect[]>([]);
  function capture() {
    if (ref.current)
      previous.current = Array.from(ref.current.children, (card) =>
        card.getBoundingClientRect(),
      );
  }
  useGSAP(
    () => {
      const bounds = previous.current;
      previous.current = [];
      if (
        !skeleton &&
        ref.current &&
        !document.documentElement.hasAttribute('data-locale-moving')
      ) {
        return animateCatalog(ref.current, bounds);
      }
    },
    { dependencies: [layout, skeleton], revertOnUpdate: true },
  );
  return { ref, capture };
}
