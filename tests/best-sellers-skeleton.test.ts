import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { it, expect, vi } from 'vitest';
import Loading from '@/app/[locale]/admin/best-sellers/loading';
import fa from '@/messages/fa.json';
vi.mock('next-intl', () => ({
  useTranslations: () => (key: keyof typeof fa.bestSellers) =>
    fa.bestSellers[key],
}));
vi.mock('@/components/admin/admin-page-frame', () => ({
  AdminFrame: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('@/app/[locale]/admin/articles/actions', () => ({}));
vi.mock('@/app/[locale]/admin/slider-products/actions', () => ({}));
vi.mock('@/app/[locale]/admin/home-products/actions', () => ({}));
vi.mock('@/app/[locale]/admin/home-categories/actions', () => ({}));
vi.mock('@/components/admin/publication-frame', () => ({}));
vi.mock('@/components/ui/image-preview', () => ({}));
vi.mock('@/components/ui/searchable-select', () => ({}));
it('loads both best seller panels and splits only the automatic zigzag list', () => {
  const html = renderToStaticMarkup(createElement(Loading, {}));
  expect(html).toContain(fa.bestSellers.loading);
  expect(html.match(/<li /g)).toHaveLength(15);
  expect(html.match(/2xl:grid-cols-2/g)).toHaveLength(1);
  const manual = renderToStaticMarkup(
    createElement(Loading, { counts: [2, 3], manual: [false, true] }),
  );
  expect(manual.match(/<li /g)).toHaveLength(5);
  expect(manual).not.toContain('2xl:grid-cols-2');
});
