import { beforeEach, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/products/images/[path]/route';

const mocks = vi.hoisted(() => ({ find: vi.fn(), download: vi.fn() }));
vi.mock('@/lib/db', () => ({
  getDb: () => ({ productImage: { findFirst: mocks.find } }),
}));
vi.mock('@/lib/category-image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/category-image')>()),
  downloadCategoryImage: mocks.download,
}));
vi.mock('server-only', () => ({}));

const path = '58c00dc4-95fc-4efb-a52d-8fd10aa17c12.webp';
const request = () =>
  GET(new Request('http://localhost'), { params: Promise.resolve({ path }) });

beforeEach(() => vi.resetAllMocks());

it('does not read storage when no active product references the image', async () => {
  mocks.find.mockResolvedValue(null);
  expect((await request()).status).toBe(404);
  expect(mocks.find).toHaveBeenCalledWith({
    where: { path, product: { status: 'ACTIVE' } },
    select: { path: true },
  });
  expect(mocks.download).not.toHaveBeenCalled();
});

it('serves active product images without caching', async () => {
  mocks.find.mockResolvedValue({ path });
  mocks.download.mockResolvedValue(new Blob(['webp']));
  const response = await request();
  expect(response.status).toBe(200);
  expect(response.headers.get('Cache-Control')).toBe('no-store');
  expect(response.headers.get('Content-Type')).toBe('image/webp');
  expect(mocks.download).toHaveBeenCalledWith(path, 'product-images');
});
