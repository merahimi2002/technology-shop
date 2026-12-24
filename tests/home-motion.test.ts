import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { HomeMotion, HomeItem } from '@/components/store/home-motion';

it('keeps homepage cards visible in server HTML and preserves list and banner semantics', () => {
  const card = h(HomeItem, {
    effect: 'reading',
    delay: 130,
    className: 'card',
    children: 'Cover',
  });
  const banner = h(HomeItem, {
    effect: 'spotlight',
    className: 'banner',
    children: 'Category',
  });
  const home = renderToStaticMarkup(
    h(HomeMotion, {
      children: h('section', null, h('ul', null, card), banner),
    }),
  );
  expect(home).toContain('<ul><li ');
  expect(home).toContain('<div data-home-reveal="spotlight"');
  expect(home).toContain('Cover');
  expect(home).not.toMatch(/transition-delay|opacity:0|visibility:hidden/);
  expect(renderToStaticMarkup(card)).toContain('transition-delay:130ms');
});
