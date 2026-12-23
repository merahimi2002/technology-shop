import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it, vi } from 'vitest';
import Page from '@/app/[locale]/admin/articles/[slot]/page';
import messages from '@/messages/fa.json';

vi.mock('next/navigation', () => ({
  useRouter: () => ({}),
  notFound: () => {
    throw Error('missing');
  },
}));
vi.mock('@/lib/auth/admin-session', () => ({ requireAdminUser: vi.fn() }));
vi.mock('@/components/dev-skeleton-preview', () => ({
  useSkeletonPreview: () => false,
}));
vi.mock('@/components/ui/image-editor', () => ({ ImageEditor: () => null }));
vi.mock('@/app/[locale]/admin/articles/actions', () => ({
  saveArticle: vi.fn(),
  createArticle: vi.fn(),
}));
vi.mock('@/lib/db', () => ({
  getDb: () => ({
    homeArticle: {
      findUnique: async () => ({
        slot: 6,
        revision: 1,
        imagePath: null,
        titleFa: 'نقاشی با تبلت',
        titleEn: 'Tablet painting',
        summaryFa: 'خلاصه',
        summaryEn: 'Summary',
        bodyFa: 'متن',
        bodyEn: 'Body',
      }),
    },
  }),
}));

it.each(['6', 'new'])(
  'renders the single article form for %s',
  async (slot) => {
    const page = await Page({
      params: Promise.resolve({ locale: 'fa', slot }),
      searchParams: Promise.resolve({}),
    });
    const providerProps = {
      locale: 'fa' as const,
      messages,
      timeZone: 'UTC',
      children: page,
    };
    const html = renderToStaticMarkup(
      createElement(NextIntlClientProvider, providerProps),
    );
    expect(html).toContain(messages.articles.publish);
    expect(html).not.toContain(messages.articles.back);
    if (slot === '6') expect(html).toContain('Tablet painting');
    else expect(html).not.toContain('Tablet painting');
  },
);
