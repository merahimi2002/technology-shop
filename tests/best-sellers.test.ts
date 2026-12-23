import { beforeEach, expect, it, vi } from 'vitest';
import { getBestSellers } from '@/lib/best-sellers';
const m = vi.hoisted(() => ({
  settings: vi.fn(),
  products: vi.fn(),
  sales: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('@/components/store/catalog-product-card', () => ({
  catalogProductCardSelect: { id: true },
}));
vi.mock('@/lib/db', () => ({
  getDb: () => ({
    siteSettings: { findUnique: m.settings },
    product: { findMany: m.products },
    $queryRaw: m.sales,
  }),
}));
const a = { id: 'a', variants: [{ stock: 0 }] };
const b = { id: 'b', variants: [{ stock: 2 }] };
beforeEach(() => vi.resetAllMocks());

it('shows manual selections in admin order and skips inactive items', async () => {
  m.settings.mockResolvedValue({ bestSellerIds: ['b', 'gone', 'a'] });
  m.products.mockResolvedValue([a, b]);
  expect(await getBestSellers()).toEqual({ ranked: true, products: [b, a] });
  expect(m.products.mock.calls[0][0].where.status).toBe('ACTIVE');
  expect(m.sales).not.toHaveBeenCalled();
});
it('uses sales order when the entire manual list is stale', async () => {
  m.settings.mockResolvedValue({ bestSellerIds: ['gone'] });
  m.products.mockResolvedValueOnce([]).mockResolvedValueOnce([a, b]);
  m.sales.mockResolvedValue([{ id: 'b' }, { id: 'a' }]);
  expect(await getBestSellers()).toEqual({ ranked: true, products: [b, a] });
});
it('shows only unranked in-stock suggestions before sales', async () => {
  m.settings.mockResolvedValue({
    bestSellerIds: [],
    homeProductIds: ['a', 'b'],
  });
  m.sales.mockResolvedValue([]);
  m.products.mockResolvedValue([a, b]);
  expect(await getBestSellers()).toEqual({ ranked: false, products: [b] });
});
it('can start without settings or sales', async () => {
  m.settings.mockResolvedValue(null);
  m.sales.mockResolvedValue([]);
  m.products.mockResolvedValue([]);
  expect(await getBestSellers()).toEqual({ ranked: false, products: [] });
});

it('previews manual order or automatic sales independently of the live list', async () => {
  m.settings.mockResolvedValue({ bestSellerIds: ['a'] });
  m.products.mockResolvedValue([a, b]);
  m.sales.mockResolvedValue([{ id: 'b' }]);
  expect(
    (await getBestSellers({ layout: 1, ids: ['b', 'a'] })).products,
  ).toEqual([b, a]);
  expect((await getBestSellers({ layout: 1, ids: [] })).products).toEqual([b]);
  expect((await getBestSellers()).products).toEqual([a]);
});

it('fills two columns without duplicating sales or assigning ranks to filler products', async () => {
  m.settings.mockResolvedValue({
    bestSellerLayout: 2,
    bestSellerIds: [],
    homeProductIds: ['b'],
  });
  m.sales.mockResolvedValue([{ id: 'b' }]);
  m.products
    .mockResolvedValueOnce([b])
    .mockResolvedValueOnce([b])
    .mockResolvedValueOnce(
      Array.from({ length: 9 }, (_, i) => ({ ...a, id: String(i) })),
    );
  const result = await getBestSellers();
  expect(result.rankedCount).toBe(1);
  expect(result.zigzag).toBe(true);
  expect(new Set(result.products.map((p) => p.id)).size).toBe(10);
  expect(m.products.mock.lastCall?.[0].take).toBe(9);
});
it('previews the ten selected products in order even when layout one is live', async () => {
  const ids = Array.from({ length: 10 }, (_, i) => String(i));
  m.settings.mockResolvedValue({ bestSellerLayout: 1 });
  m.products.mockResolvedValue(ids.map((id) => ({ ...a, id })).reverse());
  const result = await getBestSellers({ layout: 2, ids });
  expect(result.products.map((p) => p.id)).toEqual(ids);
  expect(m.sales).not.toHaveBeenCalled();
});
