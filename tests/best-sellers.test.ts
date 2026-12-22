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
