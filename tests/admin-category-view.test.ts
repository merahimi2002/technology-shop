import { AdminProducts } from '@/components/admin/admin-products';
import { parseProductFilters } from '@/lib/admin/product-input';
import { createElement as h } from 'react';
import { it, vi, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { AdminCategories } from '@/components/admin/admin-categories';
import {
  CatalogViewProvider,
  CatalogViewSwitch,
} from '@/components/admin/catalog-view';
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
            children: h(CatalogViewProvider, {
              initialView: view,
              children: h(
                'div',
                null,
                h(CatalogViewSwitch),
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
      expect(
        html
          .split(messages.adminProducts.cardsPerRow)[1]
          ?.split('</div>')[0]
          ?.match(/type="radio"/g) ?? [],
      ).toHaveLength(view === 'cards' ? 4 : 0);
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

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('@/components/admin/product-delete-button', () => ({
  ProductDeleteButton: () => h('button', null, 'Delete product'),
}));
vi.mock('@/components/ui/searchable-select', () => ({
  SearchableSelect: () => null,
}));
it.each(['fa', 'en'] as const)(
  'shares product data, operations and loading states across views in %s',
  (locale) => {
    const messages = locale === 'fa' ? fa : en;
    const variant = {
      id: 'v',
      sku: 'blue',
      nameFa: 'آبی',
      nameEn: 'Blue',
      price: '123456',
      stock: 27,
      isActive: true,
    };
    for (const view of ['cards', 'table'] as const) {
      const render = (loading = false) =>
        renderToStaticMarkup(
          h(NextIntlClientProvider, {
            locale,
            messages,
            timeZone: 'UTC',
            children: h(CatalogViewProvider, {
              initialView: view,
              children: h(AdminProducts, {
                filters: parseProductFilters({ q: 'sound', category: 'audio' }),
                categories: [
                  {
                    id: 'audio',
                    slug: 'audio',
                    nameEn: 'Audio',
                    nameFa: 'صدا',
                  },
                ],
                page: 1,
                pages: 3,
                loading,
                products: [
                  {
                    id: 'item',
                    updatedAt: '',
                    slug: 'speaker',
                    nameEn: 'Speaker',
                    nameFa: 'بلندگو',
                    descriptionEn: '',
                    descriptionFa: '',
                    featuresFa: [],
                    featuresEn: [],
                    categoryId: 'audio',
                    status: 'ACTIVE',
                    coverPath: 'speaker.webp',
                    pendingQuestionCount: 2,
                    pendingReviewCount: 1,
                    variants: [
                      variant,
                      {
                        ...variant,
                        id: 'inactive',
                        price: '100',
                        stock: 99,
                        isActive: false,
                      },
                    ],
                  },
                ],
              }),
            }),
          }),
        );
      const html = render();
      expect(html.includes('<table')).toBe(view === 'table');
      expect(
        html
          .split(messages.adminProducts.cardsPerRow)[1]
          ?.split('</div>')[0]
          ?.match(/type="radio"/g) ?? [],
      ).toHaveLength(view === 'cards' ? 4 : 0);
      for (const value of [
        'speaker.webp',
        '/admin/products/item',
        '/admin/reviews?product=item',
        '/admin/questions?product=item',
        'Delete product',
        'q=sound',
        'category=audio',
        new Intl.NumberFormat(locale).format(123456),
        new Intl.NumberFormat(locale).format(27),
      ])
        expect(html).toContain(value);
      const skeleton = render(true);
      expect(skeleton).toContain('aria-busy="true"');
      expect(skeleton).not.toContain('speaker.webp');
    }
  },
);
