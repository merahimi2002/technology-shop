import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { it, expect } from 'vitest';
import { ProductRecommendationsEditor } from '@/components/admin/product-recommendations-editor';
import fa from '@/messages/fa.json';
import en from '@/messages/en.json';

it.each(['fa', 'en'] as const)(
  'shows manual order, search and the selection limit in %s',
  (locale) => {
    const messages = locale === 'fa' ? fa : en;
    const products = ['a', 'b', 'c', 'd', 'e'].map((id) => ({
      id,
      nameFa: 'کالا ' + id,
      nameEn: 'Item ' + id,
      images: [{ path: id + '.webp' }],
    }));
    const render = (selected: string[] | null) =>
      renderToStaticMarkup(
        h(NextIntlClientProvider, {
          locale,
          messages,
          timeZone: 'UTC',
          children: h(ProductRecommendationsEditor, {
            products,
            automaticIds: ['e'],
            selected,
            onChange: () => {},
          }),
        }),
      );
    const automatic = render(null);
    expect(automatic.match(/type="radio"/g)).toHaveLength(2);
    expect(automatic).not.toContain('type="search"');
    const manual = render(['b', 'a']);
    expect(manual).toContain(messages.adminProducts.addRecommendation);
    expect(manual.indexOf('b.webp')).toBeLessThan(manual.indexOf('a.webp'));
    expect(manual).not.toContain('e.webp');
    expect(automatic).toContain('e.webp');
    expect(manual).toContain('lucide-grip-vertical');
    const full = render(['a', 'b', 'c', 'd']);
    expect(full).toContain(messages.adminProducts.recommendationFull);
    expect(full).not.toContain('e.webp');
  },
);
