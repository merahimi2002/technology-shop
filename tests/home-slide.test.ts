import { beforeEach, expect, it, vi } from 'vitest';
import {
  saveSlide,
  saveSlider,
  deleteSlide,
} from '@/app/[locale]/admin/slider-products/actions';
import { sliderOrder, swapSlide } from '@/lib/home-products';
import { localizedSlide, slideInput } from '@/lib/home-slide';
const m = vi.hoisted(() => ({
  user: vi.fn(),
  count: vi.fn(),
  findMany: vi.fn(),
  sliderUpdate: vi.fn(),
  published: {
    count: vi.fn(),
    findMany: vi.fn(),
    deleteMany: vi.fn(),
    createMany: vi.fn(),
  },
  findUnique: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
  delete: vi.fn(),
  remove: vi.fn(),
  upload: vi.fn(),
}));
vi.mock('@/lib/auth/session', () => ({ getCurrentUser: m.user }));
vi.mock('@/lib/db', () => {
  const db = {
    homeSlide: m,
    publishedSlide: m.published,
    slider: { update: m.sliderUpdate },
  };
  return {
    getDb: () => ({
      ...db,
      $transaction: (fn: (tx: typeof db) => unknown) => fn(db),
    }),
  };
});
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/category-image', () => ({
  encodeCategoryImage: vi.fn(),
  uploadCategoryImage: m.upload,
  removeCategoryImage: m.remove,
}));
function photo() {
  const form = new FormData();
  form.set('image', new File(['test'], 'slide.png'));
  return form;
}
beforeEach(() => {
  vi.resetAllMocks();
  m.user.mockResolvedValue({ role: 'ADMIN' });
  m.upload.mockResolvedValue('new.webp');
  m.findUnique.mockResolvedValue({
    id: 's',
    imagePath: 'old.webp',
    updatedAt: new Date(),
  });
});
it('drafts a single photo without copy, products or categories', async () => {
  expect(await saveSlide(null, photo())).toBe('saved');
  expect(m.create.mock.calls[0][0].data).toEqual({
    ...slideInput.parse({}),
    sliderId: 'home',
    imagePath: 'new.webp',
  });
});
it('requires a photo for a new slide', async () => {
  expect(await saveSlide(null, new FormData())).toBe('photoRequired');
  expect(m.create).not.toHaveBeenCalled();
});
it('keeps the previous file if an update fails', async () => {
  m.update.mockRejectedValue(new Error());
  expect(await saveSlide('s', photo())).toBe('error');
  expect(m.remove.mock.calls).toEqual([['new.webp']]);
});
it('cleans up the replaced file after saving', async () => {
  expect(await saveSlide('s', photo())).toBe('saved');
  expect(m.remove.mock.calls).toEqual([['old.webp']]);
});
it('blocks customer uploads and deletes', async () => {
  m.user.mockResolvedValue({ role: 'CUSTOMER' });
  expect(await saveSlide(null, photo())).toBe('error');
  expect(await deleteSlide('s')).toBe('error');
  expect(m.upload).not.toHaveBeenCalled();
  expect(m.delete).not.toHaveBeenCalled();
});
it('requires a safe link with a button label', () => {
  for (const href of [
    '',
    '//other.test',
    'javascript:alert(1)',
    '/\\other.test',
  ])
    expect(slideInput.safeParse({ buttonFa: 'خرید', href }).success).toBe(
      false,
    );
  const data = slideInput.parse({
    buttonFa: 'خرید',
    href: '/fa',
    titleFa: 'اپل',
    titleEn: 'Apple',
  });
  const item = {
    sliderId: 'home',
    ...data,
    id: 's',
    imagePath: 'private.webp',
    updatedAt: new Date(),
  };
  expect(localizedSlide(item, 'en')).toMatchObject({
    title: 'Apple',
    button: 'خرید',
    href: '/fa',
  });
  expect(localizedSlide(item, 'fa').title).toBe('اپل');
  for (const locale of ['fa', 'en']) {
    expect(
      localizedSlide({ ...item, href: '/products?brand=apple' }, locale).href,
    ).toBe('/' + locale + '/products?brand=apple');
    expect(
      localizedSlide({ ...item, href: '/products/example' }, locale).href,
    ).toBe(`/${locale}/products/example`);
  }
});

it('keeps the live image when replacing or deleting a draft', async () => {
  m.published.count.mockResolvedValue(1);
  m.delete.mockResolvedValue({ imagePath: 'old.webp' });
  expect(await saveSlide('s', photo())).toBe('saved');
  expect(await deleteSlide('s')).toBe('deleted');
  expect(m.remove).not.toHaveBeenCalled();
  expect(m.sliderUpdate.mock.lastCall?.[0].data).toEqual({ sliderDirty: true });
});
it('saves the live slider in manual order', async () => {
  const rows = ['a', 'b'].map((id, i) => ({
    id,
    imagePath: id + '.webp',
    position: i + 1,
  }));
  m.findMany.mockResolvedValue(rows);
  m.published.findMany.mockResolvedValue([]);
  const selection = { ids: ['b', 'a'], count: 2 };

  expect(await saveSlider(selection)).toBe('saved');
  expect(m.published.createMany.mock.lastCall?.[0].data).toEqual([
    { ...rows[1], position: 1 },
    { ...rows[0], position: 2 },
  ]);
  expect(m.sliderUpdate.mock.lastCall?.[0].data).toEqual({
    sliderSelection: selection,
    sliderDraft: {},
    sliderDirty: false,
  });
});
it('rejects unauthorized and stale selections before changing the live list', async () => {
  m.findMany.mockResolvedValue([]);
  expect(await saveSlider({ ids: ['gone'], count: 1 })).toBe('invalid');
  expect(await saveSlider({ ids: [], count: 7 })).toBe('invalid');
  m.user.mockResolvedValue(null);
  expect(await saveSlider({ ids: [], count: 0 })).toBe('error');
  expect(m.published.deleteMany).not.toHaveBeenCalled();
});

it('allows exactly one through six distinct slides with no automatic fallback', async () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  m.published.findMany.mockResolvedValue([]);
  m.findMany.mockResolvedValue(ids.map((id) => ({ id })));
  for (const count of [1, 2, 3, 4, 5, 6]) {
    expect(await saveSlider({ ids: ids.slice(0, count), count })).toBe('saved');
    expect(m.published.createMany.mock.lastCall?.[0].data).toHaveLength(count);
  }
  for (const selection of [
    { ids: [], count: 0 },
    { ids, count: 7 },
    { ids: ['a'], count: 2 },
    { ids: ['a', ''], count: 2 },
    { ids: ['a', 'a'], count: 2 },
  ])
    expect(await saveSlider(selection)).toBe('invalid');
  expect(swapSlide(['a', 'b', 'c'], 0, 'c')).toEqual(['c', 'b', 'a']);
  expect(swapSlide(['a', 'b'], 3, 'a')).toEqual(['', 'b', '', 'a']);
});
it('preserves filled slots when adding a new slide from the header', async () => {
  m.create.mockResolvedValue({ id: 'new-id' });
  const ids = ['a', 'b'];
  expect(
    await saveSlide(null, photo(), JSON.stringify({ ids, index: -1 })),
  ).toBe('saved');
  expect(m.sliderUpdate.mock.lastCall?.[0].data.sliderDraft).toEqual({
    ids,
    count: 2,
  });
});
it('keeps empty slots when adding a new slide from the header', async () => {
  m.create.mockResolvedValue({ id: 'new-id' });
  expect(
    await saveSlide(
      null,
      photo(),
      JSON.stringify({ ids: ['a', '', ''], index: 2 }),
    ),
  ).toBe('saved');
  expect(m.sliderUpdate.mock.lastCall?.[0].data.sliderDraft).toEqual({
    ids: ['a', '', 'new-id'],
    count: 3,
  });
});
it('clears only the confirmed slide slot in the draft', async () => {
  m.delete.mockResolvedValue({ imagePath: 'old.webp' });
  m.published.count.mockResolvedValue(1);
  expect(
    await deleteSlide('b', JSON.stringify({ ids: ['a', 'b', 'c'], index: 1 })),
  ).toBe('deleted');
  expect(m.sliderUpdate.mock.lastCall?.[0].data).toEqual({
    sliderDirty: true,
    sliderDraft: { ids: ['a', '', 'c'], count: 3 },
  });
  expect(m.published.deleteMany).not.toHaveBeenCalled();
  expect(m.remove).not.toHaveBeenCalled();
});

it('isolates publishing, draft settings and deletes by slider', async () => {
  m.findMany.mockResolvedValue([{ id: 'a', sliderId: 'other' }]);
  m.published.findMany.mockResolvedValue([]);
  expect(await saveSlider({ ids: ['a'], count: 1 }, 'other')).toBe('saved');
  expect(m.findMany).toHaveBeenCalledWith(
    expect.objectContaining({ where: { sliderId: 'other' } }),
  );
  expect(m.sliderUpdate).toHaveBeenCalledWith(
    expect.objectContaining({ where: { id: 'other' } }),
  );
  expect(m.published.deleteMany).toHaveBeenCalledWith({
    where: { sliderId: 'other' },
  });
  expect(await saveSlider({ ids: ['foreign'], count: 1 }, 'other')).toBe(
    'invalid',
  );
  expect(m.published.deleteMany).toHaveBeenCalledTimes(1);
});

it('keeps slider details independent of display count and closes empty slots', () => {
  expect(sliderOrder(['b', '', 'a', 'gone'], ['a', 'b', 'c'])).toEqual([
    'b',
    'a',
    'c',
  ]);
  expect(sliderOrder([], [])).toEqual([]);
});
