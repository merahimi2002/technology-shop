import { beforeEach, expect, it, vi } from 'vitest';
import {
  publishLatestProducts,
  saveLatestProductsDraft,
  publishShowcase,
  saveShowcaseDraft,
  publishBestSellers,
  saveBestSellersDraft,
} from '@/app/[locale]/admin/home-products/actions';
import {
  showcaseSlots,
  reorderShowcase,
  orderedItems,
  HOME_SELECTION_LIMIT,
} from '@/lib/home-products';
const { getCurrentUser, count, upsert, revalidatePath } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  count: vi.fn(),
  upsert: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock('@/lib/auth/session', () => ({ getCurrentUser }));
vi.mock('@/lib/db', () => ({
  getDb: () => ({
    category: { findUnique: async () => ({ id: 'audio' }) },
    product: { count },
    siteSettings: { upsert },
  }),
}));
vi.mock('next/cache', () => ({ revalidatePath }));
beforeEach(() => {
  vi.resetAllMocks();
  getCurrentUser.mockResolvedValue({ role: 'ADMIN' });
});
it.each([null, 'CUSTOMER'])('blocks unauthorized saves by %s', async (role) => {
  getCurrentUser.mockResolvedValue(role ? { role } : null);
  expect(await publishLatestProducts([])).toBe('error');
  expect(upsert).not.toHaveBeenCalled();
});
it('rejects invalid IDs, duplicates, inactive products and oversized lists', async () => {
  count.mockResolvedValue(0);
  for (const ids of [
    null,
    [''],
    ['a', 'a'],
    ['inactive'],
    Array.from({ length: HOME_SELECTION_LIMIT + 1 }, (_, i) => String(i)),
  ])
    expect(await publishLatestProducts(ids)).toBe('invalid');
  expect(upsert).not.toHaveBeenCalled();
});
it.each(['ADMIN', 'OWNER'])(
  'saves ordered active IDs and restores automatic mode for %s',
  async (role) => {
    getCurrentUser.mockResolvedValue({ role });
    count.mockResolvedValue(2);
    expect(await publishLatestProducts(['b', 'a'])).toBe('saved');
    expect(count).toHaveBeenCalledWith({
      where: { id: { in: ['b', 'a'] }, status: 'ACTIVE' },
    });
    expect(upsert.mock.calls[0][0].update).toEqual({
      homeProductIds: ['b', 'a'],
      homeProductCount: 12,
      homeProductDraft: {},
    });
    expect(await publishLatestProducts([])).toBe('saved');
    expect(upsert.mock.calls[1][0].update).toEqual({
      homeProductIds: [],
      homeProductCount: 12,
      homeProductDraft: {},
    });
    expect(revalidatePath).toHaveBeenCalledWith('/[locale]/(store)', 'page');
  },
);
function slot(category: string, ids: string[] = [], limit: 1 | 2 | 3 = 2) {
  return { category, ids, limit };
}
it('rejects a third product in either spotlight', async () => {
  const ids = ['x', 'y', 'z'];
  count.mockResolvedValue(3);
  expect(await publishShowcase([slot('a', ids)])).toBe('invalid');
  expect(await publishShowcase([slot('a', []), slot('b', ids)])).toBe(
    'invalid',
  );
  expect(upsert).not.toHaveBeenCalled();
});
it('round trips a single spotlight with one product and rejects excess picks', async () => {
  count.mockResolvedValue(1);
  expect(await publishShowcase([slot('audio', ['x'], 1)])).toBe('saved');
  const data = upsert.mock.calls[0][0].update;
  expect(data.showcaseLimits).toEqual([1]);
  expect(showcaseSlots(['audio', 'b'], data)[0]).toEqual(
    slot('audio', ['x'], 1),
  );
  count.mockResolvedValue(2);
  expect(await publishShowcase([slot('audio', ['x', 'y'], 1)])).toBe('invalid');
  expect(upsert).toHaveBeenCalledTimes(1);
});
it('scopes spotlight picks to the category and refreshes the standalone editor', async () => {
  count.mockResolvedValueOnce(1).mockResolvedValueOnce(2);
  expect(await publishShowcase([slot('audio', ['a', 'b'])])).toBe('invalid');
  expect(upsert).not.toHaveBeenCalled();
  expect(await publishShowcase([slot('audio', ['b', 'a'])])).toBe('saved');
  expect(count).toHaveBeenLastCalledWith({
    where: { categoryId: 'audio', id: { in: ['b', 'a'] }, status: 'ACTIVE' },
  });
  expect(upsert.mock.calls[0][0].update).toEqual({
    showcaseDraft: [],
    thirdShowcaseCategoryId: null,
    thirdShowcaseProductIds: [],
    showcaseLimits: [2],
    showcaseCategoryId: 'audio',
    secondShowcaseCategoryId: null,
    secondShowcaseProductIds: [],
    showcaseProductIds: ['b', 'a'],
  });
  expect(revalidatePath).toHaveBeenCalledWith(
    '/[locale]/admin/category-showcase',
    'page',
  );
  expect(await publishShowcase([slot('audio', [])])).toBe('saved');
  expect(upsert.mock.calls[1][0].update.showcaseProductIds).toEqual([]);
});
it('retains the chosen order when a product disappears', () => {
  expect(
    orderedItems([{ id: 'a' }, { id: 'b' }], ['b', 'deleted', 'a']),
  ).toEqual([{ id: 'b' }, { id: 'a' }]);
});
it('reports a write failure without revalidating', async () => {
  upsert.mockRejectedValue(new Error());
  expect(await publishLatestProducts([])).toBe('error');
  expect(revalidatePath).not.toHaveBeenCalled();
});

it('keeps the best seller order separate from latest products and restores automatic mode', async () => {
  count.mockResolvedValue(2);
  expect(await publishBestSellers(['b', 'a'])).toBe('saved');
  expect(upsert.mock.calls[0][0].update).toEqual({
    bestSellerDraft: {},
    bestSellerLayout: 1,
    bestSellerIds: ['b', 'a'],
  });
  expect(revalidatePath).toHaveBeenCalledWith(
    '/[locale]/admin/best-sellers',
    'page',
  );
  expect(revalidatePath).toHaveBeenCalledWith('/[locale]/(store)', 'page');
  expect(await publishBestSellers([])).toBe('saved');
  expect(upsert.mock.calls[1][0].update).toEqual({
    bestSellerDraft: {},
    bestSellerLayout: 1,
    bestSellerIds: [],
  });
});
it('rejects invalid best sellers and unauthorized users', async () => {
  count.mockResolvedValue(0);
  expect(await publishBestSellers(['inactive'])).toBe('invalid');
  expect(await publishBestSellers(['a', 'a'])).toBe('invalid');
  expect(
    await publishBestSellers(Array.from({ length: 13 }, (_, i) => String(i))),
  ).toBe('invalid');
  getCurrentUser.mockResolvedValue({ role: 'CUSTOMER' });
  expect(await publishBestSellers([])).toBe('error');
  expect(upsert).not.toHaveBeenCalled();
});
it('saves two distinct categories together and rejects invalid second picks', async () => {
  expect(await publishShowcase([slot('a', []), slot('a', [])])).toBe('invalid');
  count.mockResolvedValueOnce(0).mockResolvedValueOnce(2);
  expect(await publishShowcase([slot('a', []), slot('b', ['x'])])).toBe(
    'invalid',
  );
  expect(upsert).not.toHaveBeenCalled();
  expect(await publishShowcase([slot('a', []), slot('b', ['y', 'x'])])).toBe(
    'saved',
  );
  expect(upsert.mock.calls[0][0].update).toEqual({
    showcaseDraft: [],
    thirdShowcaseCategoryId: null,
    thirdShowcaseProductIds: [],
    showcaseLimits: [2, 2],
    showcaseCategoryId: 'a',
    showcaseProductIds: [],
    secondShowcaseCategoryId: 'b',
    secondShowcaseProductIds: ['y', 'x'],
  });
});
it('reserves configured slots before choosing fallback categories', () => {
  const settings = {
    showcaseCategoryId: 'deleted',
    secondShowcaseCategoryId: 'a',
    thirdShowcaseCategoryId: 'b',
    showcaseLimits: [2, 3, 2],
    showcaseProductIds: ['stale'],
    secondShowcaseProductIds: [],
    thirdShowcaseProductIds: [],
  };
  expect(showcaseSlots(['a', 'a', 'b', 'c'], settings)).toEqual([
    slot('c'),
    slot('a', [], 3),
    slot('b'),
  ]);
  expect(showcaseSlots(['a', 'a'], null)).toEqual([slot('a')]);
  expect(showcaseSlots([], null)).toEqual([]);
});
it('stores independent limits and three ordered products', async () => {
  count.mockResolvedValue(3);
  expect(
    await publishShowcase([
      slot('a'),
      slot('b', [], 3),
      slot('c', ['z', 'x', 'y'], 3),
    ]),
  ).toBe('saved');
  expect(upsert.mock.calls[0][0].update).toMatchObject({
    showcaseLimits: [2, 3, 3],
    thirdShowcaseCategoryId: 'c',
    thirdShowcaseProductIds: ['z', 'x', 'y'],
  });
  expect(await publishShowcase([slot('b'), slot('c')])).toBe('saved');
  expect(upsert.mock.calls[1][0].update.showcaseLimits).toEqual([2, 2]);
});
it('rejects invalid counts and duplicate third categories', async () => {
  expect(await publishShowcase([slot('a'), slot('b'), slot('a')])).toBe(
    'invalid',
  );
  expect(
    await publishShowcase([slot('a'), slot('b'), slot('c'), slot('d')]),
  ).toBe('invalid');
  expect(await publishShowcase([slot('a'), slot('b', [], 4 as 3)])).toBe(
    'invalid',
  );
  expect(upsert).not.toHaveBeenCalled();
});
it('moves picks between all three positions', () => {
  expect(reorderShowcase(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
  expect(reorderShowcase(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
});
it('persists drafts without changing the public selection and clears them on publish', async () => {
  const slots = [slot('audio', [], 1), slot('phone', [], 3)];
  expect(await saveShowcaseDraft(slots)).toBe('saved');
  expect(upsert.mock.calls[0][0].update).toEqual({ showcaseDraft: slots });
  expect(revalidatePath).not.toHaveBeenCalledWith('/[locale]/(store)', 'page');
  expect(await publishShowcase(slots)).toBe('saved');
  expect(upsert.mock.calls[1][0].update).toMatchObject({
    showcaseLimits: [1, 3],
    showcaseDraft: [],
  });
  expect(revalidatePath).toHaveBeenCalledWith('/[locale]/(store)', 'page');
});
it('blocks unauthorized draft and publish requests', async () => {
  getCurrentUser.mockResolvedValue({ role: 'CUSTOMER' });
  expect(await saveShowcaseDraft([slot('a')])).toBe('error');
  expect(await publishShowcase([slot('a')])).toBe('error');
  expect(upsert).not.toHaveBeenCalled();
});

it('saves automatic and manual drafts without touching the homepage', async () => {
  count.mockResolvedValue(1);
  for (const ids of [[], ['a']]) {
    expect(await saveBestSellersDraft(ids)).toBe('saved');
    expect(upsert.mock.lastCall?.[0].update).toEqual({
      bestSellerDraft: { layout: 1, ids },
    });
  }
  expect(revalidatePath).not.toHaveBeenCalledWith('/[locale]/(store)', 'page');
});

it('keeps the zigzag layout in drafts and validates the count before publishing', async () => {
  const ids = Array.from({ length: 10 }, (_, i) => String(i));
  count.mockResolvedValue(10);
  expect(await saveBestSellersDraft({ layout: 2, ids })).toBe('saved');
  expect(upsert.mock.lastCall?.[0].update).toEqual({
    bestSellerDraft: { layout: 2, ids },
  });
  expect(await publishBestSellers({ layout: 2, ids })).toBe('saved');
  expect(upsert.mock.lastCall?.[0].update).toEqual({
    bestSellerIds: ids,
    bestSellerLayout: 2,
    bestSellerDraft: {},
  });
  expect(await publishBestSellers({ layout: 2, ids: ids.slice(1) })).toBe(
    'invalid',
  );
  expect(await publishBestSellers({ layout: 3, ids })).toBe('invalid');
  count.mockResolvedValue(9);
  expect(await publishBestSellers({ layout: 2, ids: [] })).toBe('invalid');
});

it('saves automatic and ordered latest product drafts without publishing', async () => {
  count.mockResolvedValue(2);
  for (const ids of [[], ['b', 'a']]) {
    expect(await saveLatestProductsDraft(ids)).toBe('saved');
    expect(upsert.mock.lastCall?.[0].update).toEqual({
      homeProductDraft: { ids, count: 12 },
    });
  }
  expect(revalidatePath).not.toHaveBeenCalledWith('/[locale]/(store)', 'page');
  expect(await saveLatestProductsDraft(['a', 'a'])).toBe('invalid');
  getCurrentUser.mockResolvedValue(null);
  expect(await saveLatestProductsDraft([])).toBe('error');
  expect(upsert).toHaveBeenCalledTimes(2);
});

it('persists the selected latest products count through draft and publication', async () => {
  for (const count of [1, 6, 12]) {
    const selection = { ids: [], count };
    expect(await saveLatestProductsDraft(selection)).toBe('saved');
    expect(upsert.mock.lastCall?.[0].update).toEqual({
      homeProductDraft: selection,
    });
    expect(await publishLatestProducts(selection)).toBe('saved');
    expect(upsert.mock.lastCall?.[0].update).toEqual({
      homeProductIds: [],
      homeProductCount: count,
      homeProductDraft: {},
    });
  }
});
it('rejects invalid automatic counts', async () => {
  for (const count of [0, -1, 13, 1.5, '5', null]) {
    expect(await publishLatestProducts({ ids: [], count })).toBe('invalid');
    expect(await saveLatestProductsDraft({ ids: [], count })).toBe('invalid');
  }
  expect(upsert).not.toHaveBeenCalled();
});
