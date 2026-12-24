import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { it, expect, vi } from 'vitest';
import { CatalogViewProvider } from '@/components/admin/catalog-view';
import { AdminUsers } from '@/app/[locale]/admin/admin-users';
import { AdminSelectionsTable } from '@/components/admin/admin-selections-table';
import { ProductFeedbackModeration } from '@/components/admin/product-feedback-moderation';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/admin/users',
  useRouter: () => ({}),
}));
vi.mock('@/app/[locale]/admin/actions', () => ({}));
vi.mock('@/app/[locale]/admin/products/review-actions', () => ({}));
vi.mock('@/components/ui/image-preview', () => ({ ImagePreview: () => null }));
vi.mock('@/components/pagination', () => ({ Pagination: () => null }));

const user = {
  id: 'one',
  name: 'Alex',
  email: 'alex@example.org',
  image: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  role: 'CUSTOMER' as const,
  disabledAt: null,
};
for (const locale of ['en', 'fa'] as const) {
  const messages = locale === 'fa' ? fa : en;
  it.each(['cards', 'table'] as const)(
    'renders customer data and permitted actions in ' + locale + ' %s',
    (initialView) => {
      const render = (children: ReactNode) =>
        renderToStaticMarkup(
          h(NextIntlClientProvider, {
            locale,
            messages,
            timeZone: 'UTC',
            children: h(CatalogViewProvider, { initialView, children }),
          }),
        );
      const users = (canEdit: boolean) =>
        render(
          h(AdminUsers, {
            filters: {
              q: '',
              role: '',
              status: '',
              page: 1,
              pageSize: 10,
              sort: '',
              direction: 'desc',
            },
            canEdit,
            currentUserId: 'other',
            result: { users: [user], total: 1, page: 1, pages: 1 },
          }),
        );
      const html = users(true);
      expect(html).toContain(user.email);
      expect(html).toContain('sort=role');
      expect(html).toContain('sort=status');
      expect(html.match(/<dialog/g)).toHaveLength(3);
      expect(users(false)).not.toContain('<dialog');
      const selections = render(
        h(AdminSelectionsTable, {
          rows: [
            {
              ...user,
              cart: [{ id: 'p', text: 'Headphones', quantity: 2, image: null }],
              favorite: [],
              compare: [],
            },
          ],
        }),
      );
      expect(selections).toContain('Headphones');
      const longList = render(
        h(AdminSelectionsTable, {
          rows: [
            {
              ...user,
              cart: [],
              compare: [],
              favorite: Array.from({ length: 25 }, (_, i) => ({
                id: String(i),
                text: 'Example ' + i,
                image: null,
              })),
            },
          ],
        }),
      );
      if (initialView === 'cards') {
        expect(longList).toContain(messages.adminSelections.viewAll);
        expect(longList).not.toContain('Example 24');
      } else {
        expect(longList).toContain('Example 24');
      }
      expect(render(h(AdminSelectionsTable, {}))).toContain('skeleton');
      for (const kind of ['question', 'review'] as const) {
        const feedback = render(
          h(ProductFeedbackModeration, {
            locale,
            kind,
            entries: [
              {
                id: 'item',
                user,
                product: { id: 'p', name: 'Headphones', image: null },
                title: 'Subject',
                body: 'Example text',
                approvedAt: null,
                rejectedAt: null,
                createdAt: new Date(),
                ...(kind === 'question' ? { answer: null } : { rating: 4 }),
              },
            ],
          }),
        );
        expect(feedback).toContain('Example text');
        expect(feedback).toContain('/admin/products/p');
        expect(feedback).toContain('name="decision"');
        expect(feedback.includes('<dialog')).toBe(kind === 'question');
        for (const content of [feedback, selections, html]) {
          expect(content.includes('<table')).toBe(initialView === 'table');
          expect(content.includes(messages.adminProducts.cardsPerRow)).toBe(
            initialView === 'cards',
          );
        }
      }
    },
  );
}
