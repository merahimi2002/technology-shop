import { createElement as h } from 'react';
import { it, vi, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { AdminCategories } from '@/components/admin/admin-categories';
import {
  CategoryViewProvider,
  CategoryViewSwitch,
} from '@/components/admin/category-view';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';
vi.mock('@/components/dev-skeleton-preview', () => ({
  useSkeletonPreview: () => false,
}));
vi.mock('@/components/admin/category-delete-button', () => ({
  CategoryDeleteButton: () => h('button', null, 'Delete'),
}));

it.each(['fa', 'en'] as const)(
  'keeps category actions and paging in both views for %s',
  (locale) => {
    const messages = locale === 'fa' ? fa : en;
    for (const view of ['cards', 'table'] as const) {
      const render = (loading = false) =>
        renderToStaticMarkup(
          h(NextIntlClientProvider, {
            locale,
            messages,
            timeZone: 'UTC',
            children: h(CategoryViewProvider, {
              initialView: view,
              children: h(
                'div',
                null,
                h(CategoryViewSwitch),
                h(AdminCategories, {
                  categories: [
                    {
                      id: 'one',
                      nameFa: 'صدا',
                      nameEn: 'Sound',
                      slug: 'audio',
                      imagePath: 'sound.webp',
                      _count: { products: 4 },
                    },
                  ],
                  page: 1,
                  pages: 3,
                  pageSize: 10,
                  searchQuery: 'audio',
                  loading,
                }),
              ),
            }),
          }),
        );
      const html = render();
      expect(html.includes('<table')).toBe(view === 'table');
      expect(html.match(/type="radio"/g) ?? []).toHaveLength(
        view === 'cards' ? 4 : 0,
      );
      if (view === 'cards') {
        expect(html).toContain(messages.adminProducts.cardsPerRow);
        expect(html).toContain('@4xl:grid-cols-3');
        expect(html).toContain(messages.adminProducts.edit);
      }
      for (const value of [
        locale === 'fa' ? 'صدا' : 'Sound',
        '/admin/categories/new?edit=one',
        '/admin/products?category=one',
        'Delete',
        'q=audio',
        'role="switch"',
        'aria-checked="' + (view === 'cards') + '"',
        'object-contain',
      ])
        expect(html).toContain(value);
      const skeleton = render(true);
      expect(skeleton).toContain('aria-busy="true"');
      expect(skeleton).not.toContain('edit=one');
    }
  },
);
