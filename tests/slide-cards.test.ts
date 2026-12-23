import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it, vi } from 'vitest';
import { ContentCards } from '@/components/admin/content-cards';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';

vi.mock('@/components/dev-skeleton-preview', () => ({
  useSkeletonPreview: () => false,
}));

it.each(['fa', 'en'] as const)(
  'links slide cards to localized editors in %s',
  (locale) => {
    const messages = locale === 'fa' ? fa : en;
    const cards = ['apple', 'samsung', 'logitech'].map((slot, index) => ({
      slot,
      position: index + 1,
      title: index === 0 ? '' : slot,
      summary: '',
      image: '/slider/' + slot + '.webp',
    }));
    const providerProps = {
      locale,
      messages,
      timeZone: 'UTC',
      children: createElement(ContentCards, { slides: true, cards }),
    };
    const html = renderToStaticMarkup(
      createElement(NextIntlClientProvider, providerProps),
    );
    expect(html).toContain(messages.sliderProducts.newSlide);
    expect(html).toContain(messages.sliderProducts.position);
    for (const id of ['new', ...cards.map((card) => card.slot)])
      expect(html).toContain('/' + locale + '/admin/slider-products/' + id);
  },
);
