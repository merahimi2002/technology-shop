import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup, renderToReadableStream } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { it, expect, vi } from 'vitest';
import { CarouselEditor } from '@/components/admin/showcase-editor';
import Preview from '@/app/[locale]/(store)/home-categories-preview/page';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { getHomeCategories } from '@/lib/store-navigation';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
vi.mock('@/lib/auth/admin-session', () => ({ requireAdminUser: vi.fn() }));
vi.mock('@/lib/store-navigation', () => ({
  getHomeCategories: vi.fn(async () => []),
}));
vi.mock('@/components/store/storefront-categories', () => ({
  StorefrontCategorySection: 'section',
  StorefrontCategories: () => null,
}));
vi.mock('@/components/title', () => ({ Title: 'h1' }));
vi.mock('@/components/admin/admin-page-frame', () => ({
  AdminFrame: ({
    children,
    titleBadge,
    action,
  }: {
    children: ReactNode;
    titleBadge: ReactNode;
    action: ReactNode;
  }) => h('div', null, titleBadge, action, children),
}));
vi.mock('@/components/gradient-button', () => ({
  GradientButton: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('@/app/[locale]/admin/home-products/actions', () => ({}));
vi.mock('@/app/[locale]/admin/home-categories/actions', () => ({}));
vi.mock('@/components/ui/image-preview', () => ({ ImagePreview: () => null }));
vi.mock('@/components/ui/searchable-select', () => ({
  SearchableSelect: ({ label }: { label: string }) => label,
}));
vi.mock('@/components/dev-skeleton-preview', () => ({
  useSkeletonPreview: () => false,
}));
it.each(['fa', 'en'] as const)(
  'renders category controls, manual order and protected preview in %s',
  async (locale) => {
    const messages = locale === 'fa' ? fa : en;
    const products = ['a', 'b', 'c', 'd'].map((id) => ({
      id,
      nameFa: id,
      nameEn: id,
      image: null,
    }));
    function render(initial: string[]) {
      return renderToStaticMarkup(
        h(NextIntlClientProvider, {
          locale,
          messages,
          timeZone: 'UTC',
          children: h(CarouselEditor, {
            namespace: 'homeCategories',
            initialCount: 3,
            initial,
            products,
            hasDraft: true,
          }),
        }),
      );
    }
    const automatic = render([]);
    expect(automatic.match(/<li /g)).toHaveLength(3);
    for (const label of [
      messages.homeCategories.all,
      messages.showcase.save,
      messages.showcase.publish,
      messages.showcase.preview,
      messages.showcase.draft,
    ])
      expect(automatic).toContain(label);
    expect(automatic).toContain(
      '/' + locale + '/home-categories-preview?selection=',
    );
    const manual = render(['d', 'b']);
    expect(manual).toContain(messages.homeCategories.add);
    expect(manual.match(/<bdi>.<\/bdi>/g)).toEqual([
      '<bdi>d</bdi>',
      '<bdi>b</bdi>',
    ]);
    const selection = { ids: ['d', 'b'], count: 3 };
    const stream = await renderToReadableStream(
      Preview({
        params: Promise.resolve({ locale }),
        searchParams: Promise.resolve({ selection: JSON.stringify(selection) }),
      }),
    );
    await stream.allReady;
    expect(await new Response(stream).text()).toContain(
      messages.homeCategories.title,
    );
    expect(requireAdminUser).toHaveBeenCalledWith(locale, '/home-categories');
    expect(getHomeCategories).toHaveBeenCalledWith(locale, selection);
  },
);
