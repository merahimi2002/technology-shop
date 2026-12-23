import { it, expect, vi } from 'vitest';
import { GET } from '@/app/api/slides/[id]/image/route';
const m = vi.hoisted(() => ({ user: vi.fn(), download: vi.fn() }));
vi.mock('@/lib/auth/session', () => ({ getCurrentUser: m.user }));
vi.mock('@/lib/category-image', () => ({ downloadCategoryImage: m.download }));
vi.mock('@/lib/db', () => ({
  getDb: () => ({
    homeSlide: { findUnique: async () => ({ imagePath: 'draft.webp' }) },
    publishedSlide: { findUnique: async () => ({ imagePath: 'live.webp' }) },
  }),
}));
it('serves published images publicly and restricts draft images to admins', async () => {
  const ctx = { params: Promise.resolve({ id: 's' }) };
  const url = 'https://example.test/api/slides/s/image';
  m.download.mockResolvedValue('image');
  expect((await GET(new Request(url), ctx)).status).toBe(200);
  expect(m.download).toHaveBeenCalledWith('live.webp');
  const draft = new Request(url + '?draft=1');
  expect((await GET(draft, ctx)).status).toBe(404);
  expect(m.download).toHaveBeenCalledTimes(1);
  m.user.mockResolvedValue({ role: 'ADMIN' });
  expect((await GET(draft, ctx)).status).toBe(200);
  expect(m.download).toHaveBeenLastCalledWith('draft.webp');
});
