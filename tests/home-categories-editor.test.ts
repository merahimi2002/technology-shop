import ReadingsPreview from '@/app/[locale]/(store)/readings-preview/page';
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup, renderToReadableStream } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { it, expect, vi } from 'vitest';

import {
  SliderEditor,
  CarouselEditor,
} from '@/components/admin/showcase-editor';
import SliderPreview from '@/app/[locale]/(store)/slider-preview/page';
import Preview from '@/app/[locale]/(store)/home-categories-preview/page';
import { requireAdminUser } from '@/lib/auth/admin-session';
import { getHomeCategories } from '@/lib/store-navigation';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('@/lib/home-slides', () => ({
  editableSlides: async () =>
    ['a', 'b'].map((id) => ({
      id,
      titleEn: id,
      updatedAt: new Date(1),
      href: '',
    })),
}));
vi.mock('@/components/store/product-hero', () => ({
  ProductHero: ({ slides }: { slides: { image: string }[] }) =>
    slides.map((s) => s.image).join(','),
}));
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
vi.mock('@/app/[locale]/admin/articles/actions', () => ({}));
vi.mock('@/app/[locale]/admin/slider-products/actions', () => ({}));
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

it.each(['fa', 'en'] as const)(
  'shows slider controls and protects the ordered %s draft preview',
  async (locale) => {
    const messages = locale === 'fa' ? fa : en;
    const products = ['a', 'b'].map((id) => ({
      id,
      nameFa: id,
      nameEn: id,
      image: null,
    }));
    const html = renderToStaticMarkup(
      h(NextIntlClientProvider, {
        locale,
        messages,
        timeZone: 'UTC',
        children: h(SliderEditor, {
          cards: products.map((p, i) => ({
            id: p.id,
            position: i + 1,
            image: '/slider/art.webp',
            title: 'Gallery title',
            summary: 'Gallery summary',
          })),
          initial: ['a', 'b'],
          hasDraft: true,
        }),
      }),
    );
    for (const label of [
      messages.sliderProducts.slideCount,
      'Gallery title',
      'Gallery summary',
      '/slider/art.webp',
      '/' + locale + '/admin/slider-products/a',
      messages.sliderProducts.newSlide,
      messages.sliderProducts.edit,

      messages.showcase.draft,
      messages.showcase.publish,
    ])
      expect(html).toContain(label);
    expect(html.match(/type="radio"/g)).toHaveLength(6);
    expect(html.match(/slider-products\/new\?slots=/g)).toHaveLength(1);
    expect(html.indexOf('slider-products/new?')).toBeLessThan(
      html.indexOf('slider-preview?'),
    );
    expect(html.match(/btn btn-soft flex-1 rounded-full/g)).toHaveLength(2);
    const full = renderToStaticMarkup(
      h(NextIntlClientProvider, {
        locale,
        messages,
        timeZone: 'UTC',
        children: h(SliderEditor, {
          cards: [],
          initial: ['', '', '', '', '', ''],
          hasDraft: true,
        }),
      }),
    );
    expect(full.match(/<section/g)).toHaveLength(6);
    expect(html.match(/btn btn-soft btn-error rounded-full/g)).toHaveLength(2);
    expect(html).toContain(messages.sliderProducts.confirm);
    expect(full).not.toContain('btn btn-soft btn-error');
    expect(full).toContain('xl:grid-cols-3');
    expect(full).not.toContain('/slider-preview?selection=');
    expect(html).not.toContain(messages.showcase.automatic);
    expect(html).not.toContain(messages.showcase.manual);
    expect(html).toContain('/' + locale + '/slider-preview?selection=');
    const stream = await renderToReadableStream(
      SliderPreview({
        params: Promise.resolve({ locale }),
        searchParams: Promise.resolve({
          selection: JSON.stringify({ ids: ['b', 'a'], count: 2 }),
        }),
      }),
    );
    await stream.allReady;
    const rendered = await new Response(stream).text();
    expect(requireAdminUser).toHaveBeenCalledWith(locale, '/slider-products');
    expect(rendered).toContain(
      '/api/slides/b/image?v=1&amp;draft=1,/api/slides/a/image?v=1&amp;draft=1',
    );
  },
);

vi.mock('@/components/store/readings', () => ({
  Readings: ({ preview }: { preview: string[] }) => preview.join(','),
}));
it.each(['fa', 'en'] as const)(
  'renders reading controls and previews the selected order in %s',
  async (locale) => {
    const messages = locale === 'fa' ? fa : en;
    const html = renderToStaticMarkup(
      h(NextIntlClientProvider, {
        locale,
        messages,
        timeZone: 'UTC',
        children: h(SliderEditor, {
          readings: true,
          cards: ['1', '2'].map((id) => ({
            id,
            position: Number(id),
            image: '/articles/sound.webp',
            title: 'Title ' + id,
            summary: 'Summary',
          })),
          initial: ['2', '1'],
          hasDraft: true,
        }),
      }),
    );
    expect(html.match(/type="radio"/g)).toHaveLength(6);
    for (const label of [
      messages.readings.newSlide,
      messages.readings.edit,
      messages.readings.confirm,
      messages.showcase.draft,
      messages.showcase.publish,
      '/' + locale + '/readings-preview?selection=',
      '/admin/articles/new?slots=',
      'md:grid-cols-2',
    ])
      expect(html).toContain(label);
    expect(html).not.toContain('<details');
    const stream = await renderToReadableStream(
      ReadingsPreview({
        params: Promise.resolve({ locale }),
        searchParams: Promise.resolve({
          selection: JSON.stringify({ ids: ['2', '1'], count: 2 }),
        }),
      }),
    );
    await stream.allReady;
    expect(await new Response(stream).text()).toContain('2,1');
    expect(requireAdminUser).toHaveBeenCalledWith(locale, '/articles');
  },
);
