import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import Layout from '@/app/[locale]/admin/categories/layout';
import Loading from '@/app/[locale]/admin/categories/loading';

vi.mock('next/navigation', () => ({
  usePathname: () => '/fa/admin/categories/new',
}));
vi.mock('next-intl', () => ({
  useLocale: () => 'fa',
  useFormatter: () => new Intl.NumberFormat('fa'),
  useTranslations: () => (key: string) => key,
}));
vi.mock('@/components/admin/admin-page-frame', () => ({
  AdminPageFrame: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('@/components/admin/category-delete-button', () => ({}));
vi.mock('@/components/pagination', () => ({ Pagination: () => null }));

it('provides catalog context when the categories fallback renders on the editor route', () => {
  const html = renderToStaticMarkup(
    createElement(Layout, null, createElement(Loading)),
  );
  expect(html).toContain('skeleton');
});
