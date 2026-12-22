import { beforeEach, expect, it, vi } from 'vitest';
import { saveHomeCategories } from '@/app/[locale]/admin/home-categories/actions';
import { homepageCategories, HOME_SELECTION_LIMIT } from '@/lib/home-products';
const { getCurrentUser, count, upsert, revalidatePath } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  count: vi.fn(),
  upsert: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock('@/lib/auth/session', () => ({ getCurrentUser }));
vi.mock('@/lib/db', () => ({
  getDb: () => ({ category: { count }, siteSettings: { upsert } }),
}));
vi.mock('next/cache', () => ({ revalidatePath }));
beforeEach(() => {
  vi.resetAllMocks();
  getCurrentUser.mockResolvedValue({ role: 'ADMIN' });
});
it.each([null, 'CUSTOMER'])('blocks unauthorized saves by %s', async (role) => {
  getCurrentUser.mockResolvedValue(role ? { role } : null);
  expect(await saveHomeCategories([])).toBe('error');
  expect(upsert).not.toHaveBeenCalled();
});
it('rejects invalid IDs, duplicates, missing categories and oversized lists', async () => {
  count.mockResolvedValue(0);
  for (const ids of [
    null,
    [''],
    ['a', 'a'],
    ['deleted'],
    Array.from({ length: HOME_SELECTION_LIMIT + 1 }, (_, i) => String(i)),
  ])
    expect(await saveHomeCategories(ids)).toBe('invalid');
  expect(upsert).not.toHaveBeenCalled();
});
it.each(['ADMIN', 'OWNER'])(
  'saves ordered category IDs and restores automatic mode for %s',
  async (role) => {
    getCurrentUser.mockResolvedValue({ role });
    count.mockResolvedValue(2);
    expect(await saveHomeCategories(['b', 'a'])).toBe('saved');
    expect(count).toHaveBeenCalledWith({
      where: { id: { in: ['b', 'a'] } },
    });
    expect(upsert.mock.calls[0][0].update).toEqual({
      homeCategoryIds: ['b', 'a'],
    });
    expect(await saveHomeCategories([])).toBe('saved');
    expect(upsert.mock.calls[1][0].update).toEqual({ homeCategoryIds: [] });
    expect(revalidatePath).toHaveBeenCalledWith('/[locale]/(store)', 'page');
  },
);
it('retains the chosen order when a category disappears', () => {
  expect(
    homepageCategories([{ id: 'a' }, { id: 'b' }], ['b', 'deleted', 'a']),
  ).toEqual([{ id: 'b' }, { id: 'a' }]);
});
it('reports a write failure without revalidating', async () => {
  upsert.mockRejectedValue(new Error());
  expect(await saveHomeCategories([])).toBe('error');
  expect(revalidatePath).not.toHaveBeenCalled();
});

it('shows all categories in the original localized order when automatic or all deleted', () => {
  const all = [{ id: 'b' }, { id: 'a' }];
  expect(homepageCategories(all, [])).toEqual(all);
  expect(homepageCategories(all, ['deleted'])).toEqual(all);
  expect(homepageCategories(all, ['a'])).toEqual([{ id: 'a' }]);
});
