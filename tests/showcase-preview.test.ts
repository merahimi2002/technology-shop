import LatestPreview from '@/app/[locale]/(store)/latest-products-preview/page';
import { renderToReadableStream } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import BestPreview from '@/app/[locale]/(store)/best-sellers-preview/page';
import Page from '@/app/[locale]/(store)/showcase-preview/page';
import { requireAdminUser } from '@/lib/auth/admin-session';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';

vi.mock('@/lib/auth/admin-session', () => ({ requireAdminUser: vi.fn() }));
vi.mock('@/components/title', () => ({ Title: 'h1' }));
vi.mock('@/components/store/category-showcase', () => ({
  ShowcaseSections: ({ preview }: { preview: { category: string }[] }) =>
    preview[0].category,
}));

it.each(['fa', 'en'] as const)(
  'renders the protected %s preview with the local catalog',
  async (locale) => {
    const selection = JSON.stringify([
      { category: 'sample-category', limit: 2, ids: [] },
    ]);
    const page = Page({
      params: Promise.resolve({ locale }),
      searchParams: Promise.resolve({ selection }),
    });
    const errors: unknown[] = [];
    const stream = await renderToReadableStream(page, {
      onError(error) {
        errors.push(error);
      },
    });
    await stream.allReady;
    const html = await new Response(stream).text();
    expect(errors).toEqual([]);
    expect(requireAdminUser).toHaveBeenCalledWith(locale, '/category-showcase');
    const messages = (locale === 'fa' ? fa : en).showcase;
    expect(html).toContain(messages.title);
    expect(html).toContain(messages.preview);
    expect(html).toContain('sample-category');
  },
);

vi.mock('@/components/store/best-sellers', () => ({
  BestSellers: ({ preview }: { preview: { ids: string[] } }) =>
    preview.ids.join(','),
}));
it.each(['fa', 'en'] as const)(
  'protects the %s best sellers preview and keeps selection order',
  async (locale) => {
    const stream = await renderToReadableStream(
      BestPreview({
        params: Promise.resolve({ locale }),
        searchParams: Promise.resolve({
          selection: JSON.stringify(['b', 'a']),
        }),
      }),
    );
    await stream.allReady;
    const html = await new Response(stream).text();
    expect(requireAdminUser).toHaveBeenCalledWith(locale, '/best-sellers');
    expect(html).toContain((locale === 'fa' ? fa : en).bestSellers.title);
    expect(html).toContain('b,a');
  },
);

vi.mock('@/components/store/latest-products', () => ({
  LatestProducts: ({
    preview,
  }: {
    preview: { ids: string[]; count: number };
  }) =>
    preview.ids.length ? preview.ids.join(',') : 'automatic-' + preview.count,
}));
it.each(['fa', 'en'] as const)(
  'checks admin access and forwards latest products in %s',
  async (locale) => {
    for (const ids of [[], ['b', 'a']]) {
      const stream = await renderToReadableStream(
        LatestPreview({
          params: Promise.resolve({ locale }),
          searchParams: Promise.resolve({
            selection: JSON.stringify(ids.length ? ids : { ids, count: 6 }),
          }),
        }),
      );
      await stream.allReady;
      const html = await new Response(stream).text();
      expect(requireAdminUser).toHaveBeenCalledWith(locale, '/home-products');
      expect(html).toContain((locale === 'fa' ? fa : en).showcase.preview);
      expect(html).toContain(ids.length ? 'b,a' : 'automatic-6');
    }
  },
);
