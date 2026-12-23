import { beforeEach, expect, it, vi } from 'vitest';
import {
  saveHomeProducts,
  saveShowcase,
  saveBestSellers,
} from '@/app/[locale]/admin/home-products/actions';
import {
  showcaseCategories,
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
  expect(await saveHomeProducts([])).toBe('error');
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
    expect(await saveHomeProducts(ids)).toBe('invalid');
  expect(upsert).not.toHaveBeenCalled();
});
it.each(['ADMIN', 'OWNER'])(
  'saves ordered active IDs and restores automatic mode for %s',
  async (role) => {
    getCurrentUser.mockResolvedValue({ role });
    count.mockResolvedValue(2);
    expect(await saveHomeProducts(['b', 'a'])).toBe('saved');
    expect(count).toHaveBeenCalledWith({
      where: { id: { in: ['b', 'a'] }, status: 'ACTIVE' },
    });
    expect(upsert.mock.calls[0][0].update).toEqual({
      homeProductIds: ['b', 'a'],
    });
    expect(await saveHomeProducts([])).toBe('saved');
    expect(upsert.mock.calls[1][0].update).toEqual({ homeProductIds: [] });
    expect(revalidatePath).toHaveBeenCalledWith('/[locale]/(store)', 'page');
  },
);
it('rejects a third product in either spotlight', async () => {
  const ids = ['x', 'y', 'z'];
  count.mockResolvedValue(3);
  expect(await saveShowcase(ids, 'a')).toBe('invalid');
  expect(await saveShowcase([], 'a', { category: 'b', ids })).toBe('invalid');
  expect(upsert).not.toHaveBeenCalled();
});
it('scopes spotlight picks to the category and refreshes the standalone editor', async () => {
  count.mockResolvedValueOnce(1).mockResolvedValueOnce(2);
  expect(await saveShowcase(['a', 'b'], 'audio')).toBe('invalid');
  expect(upsert).not.toHaveBeenCalled();
  expect(await saveShowcase(['b', 'a'], 'audio')).toBe('saved');
  expect(count).toHaveBeenLastCalledWith({
    where: { categoryId: 'audio', id: { in: ['b', 'a'] }, status: 'ACTIVE' },
  });
  expect(upsert.mock.calls[0][0].update).toEqual({
    showcaseCategoryId: 'audio',
    secondShowcaseCategoryId: null,
    secondShowcaseProductIds: [],
    showcaseProductIds: ['b', 'a'],
  });
  expect(revalidatePath).toHaveBeenCalledWith(
    '/[locale]/admin/category-showcase',
    'page',
  );
  expect(await saveShowcase([], 'audio')).toBe('saved');
  expect(upsert.mock.calls[1][0].update.showcaseProductIds).toEqual([]);
});
it('retains the chosen order when a product disappears', () => {
  expect(
    orderedItems([{ id: 'a' }, { id: 'b' }], ['b', 'deleted', 'a']),
  ).toEqual([{ id: 'b' }, { id: 'a' }]);
});
it('reports a write failure without revalidating', async () => {
  upsert.mockRejectedValue(new Error());
  expect(await saveHomeProducts([])).toBe('error');
  expect(revalidatePath).not.toHaveBeenCalled();
});

it('keeps the best seller order separate from latest products and restores automatic mode', async () => {
  count.mockResolvedValue(2);
  expect(await saveBestSellers(['b', 'a'])).toBe('saved');
  expect(upsert.mock.calls[0][0].update).toEqual({ bestSellerIds: ['b', 'a'] });
  expect(revalidatePath).toHaveBeenCalledWith(
    '/[locale]/admin/best-sellers',
    'page',
  );
  expect(revalidatePath).toHaveBeenCalledWith('/[locale]/(store)', 'page');
  expect(await saveBestSellers([])).toBe('saved');
  expect(upsert.mock.calls[1][0].update).toEqual({ bestSellerIds: [] });
});
it('rejects invalid best sellers and unauthorized users', async () => {
  count.mockResolvedValue(0);
  expect(await saveBestSellers(['inactive'])).toBe('invalid');
  expect(await saveBestSellers(['a', 'a'])).toBe('invalid');
  expect(
    await saveBestSellers(Array.from({ length: 13 }, (_, i) => String(i))),
  ).toBe('invalid');
  getCurrentUser.mockResolvedValue({ role: 'CUSTOMER' });
  expect(await saveBestSellers([])).toBe('error');
  expect(upsert).not.toHaveBeenCalled();
});
it('saves two distinct categories together and rejects invalid second picks', async () => {
  expect(await saveShowcase([], 'a', { category: 'a', ids: [] })).toBe(
    'invalid',
  );
  count.mockResolvedValueOnce(0).mockResolvedValueOnce(2);
  expect(await saveShowcase([], 'a', { category: 'b', ids: ['x'] })).toBe(
    'invalid',
  );
  expect(upsert).not.toHaveBeenCalled();
  expect(await saveShowcase([], 'a', { category: 'b', ids: ['y', 'x'] })).toBe(
    'saved',
  );
  expect(upsert.mock.calls[0][0].update).toEqual({
    showcaseCategoryId: 'a',
    showcaseProductIds: [],
    secondShowcaseCategoryId: 'b',
    secondShowcaseProductIds: ['y', 'x'],
  });
});
it('keeps fallback categories distinct and respects the second choice', () => {
  expect(showcaseCategories(['a', 'a', 'b', 'c'])).toEqual(['a', 'b']);
  expect(showcaseCategories(['a', 'b', 'c'], 'deleted', 'a')).toEqual([
    'b',
    'a',
  ]);
  expect(showcaseCategories(['a', 'a'])).toEqual(['a']);
  expect(showcaseCategories([])).toEqual([]);
});
