import { beforeEach, expect, it, vi } from 'vitest';
import {
  publishHomeCategories,
  saveHomeCategoriesDraft,
} from '@/app/[locale]/admin/home-categories/actions';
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
  expect(await publishHomeCategories({ ids: [], count: 0 })).toBe('error');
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
    expect(await publishHomeCategories({ ids, count: 0 })).toBe('invalid');
  expect(upsert).not.toHaveBeenCalled();
});
it.each(['ADMIN', 'OWNER'])(
  'saves ordered category IDs and restores automatic mode for %s',
  async (role) => {
    getCurrentUser.mockResolvedValue({ role });
    count.mockResolvedValue(2);
    expect(await publishHomeCategories({ ids: ['b', 'a'], count: 3 })).toBe(
      'saved',
    );
    expect(count).toHaveBeenCalledWith({
      where: { id: { in: ['b', 'a'] } },
    });
    expect(upsert.mock.calls[0][0].update).toEqual({
      homeCategoryIds: ['b', 'a'],
      homeCategoryCount: 3,
      homeCategoryDraft: {},
    });
    expect(await publishHomeCategories({ ids: [], count: 0 })).toBe('saved');
    expect(upsert.mock.calls[1][0].update).toEqual({
      homeCategoryIds: [],
      homeCategoryCount: 0,
      homeCategoryDraft: {},
    });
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
  expect(await publishHomeCategories({ ids: [], count: 0 })).toBe('error');
  expect(revalidatePath).not.toHaveBeenCalled();
});

it('shows all categories in the original localized order when automatic or all deleted', () => {
  const all = [{ id: 'b' }, { id: 'a' }];
  expect(homepageCategories(all, [])).toEqual(all);
  expect(homepageCategories(all, ['deleted'])).toEqual(all);
  expect(homepageCategories(all, ['a'])).toEqual([{ id: 'a' }]);
});

it('saves category drafts without publishing', async () => {
  count.mockResolvedValue(1);
  for (const selection of [
    { ids: ['a'], count: 0 },
    { ids: [], count: 6 },
  ]) {
    expect(await saveHomeCategoriesDraft(selection)).toBe('saved');
    expect(upsert.mock.lastCall?.[0].update).toEqual({
      homeCategoryDraft: selection,
    });
  }
  expect(revalidatePath).not.toHaveBeenCalledWith('/[locale]/(store)', 'page');
  expect(await saveHomeCategoriesDraft({ ids: [], count: 2 })).toBe('invalid');
  getCurrentUser.mockResolvedValue(null);
  expect(await saveHomeCategoriesDraft({ ids: [], count: 3 })).toBe('error');
  expect(upsert).toHaveBeenCalledTimes(2);
});
it('limits automatic categories and preserves manual order', () => {
  const all = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  expect(homepageCategories(all, [], 3)).toEqual(all.slice(0, 3));
  expect(homepageCategories(all, ['d', 'c', 'a', 'b'], 3)).toEqual([
    all[3],
    all[2],
    all[0],
    all[1],
  ]);
});
