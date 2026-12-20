import { beforeEach, expect, it, vi } from 'vitest';
import { saveHomeProducts } from '@/app/[locale]/admin/home-products/actions';
import { orderedProducts, HOME_PRODUCT_LIMIT } from '@/lib/home-products';
const { getCurrentUser, count, upsert, revalidatePath } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  count: vi.fn(),
  upsert: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock('@/lib/auth/session', () => ({ getCurrentUser }));
vi.mock('@/lib/db', () => ({
  getDb: () => ({ product: { count }, siteSettings: { upsert } }),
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
    Array.from({ length: HOME_PRODUCT_LIMIT + 1 }, (_, i) => String(i)),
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
it('retains the chosen order when a product disappears', () => {
  expect(
    orderedProducts([{ id: 'a' }, { id: 'b' }], ['b', 'deleted', 'a']),
  ).toEqual([{ id: 'b' }, { id: 'a' }]);
});
it('reports a write failure without revalidating', async () => {
  upsert.mockRejectedValue(new Error());
  expect(await saveHomeProducts([])).toBe('error');
  expect(revalidatePath).not.toHaveBeenCalled();
});
