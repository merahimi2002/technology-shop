import { beforeEach, expect, it, vi } from 'vitest';
import {
  articleInput,
  articleBlocks,
  localArticle,
  coverUrl,
} from '@/lib/articles';
import {
  archivePage,
  listArticles,
  homeArticleCount,
} from '@/lib/article-data';
vi.mock('server-only', () => ({}));
vi.mock('next/server', () => ({ connection: vi.fn() }));
import {
  createArticle,
  saveArticle,
} from '@/app/[locale]/admin/articles/actions';

const m = vi.hoisted(() => ({
  user: vi.fn(),
  create: vi.fn(),
  count: vi.fn(),
  findMany: vi.fn(),
  findUnique: vi.fn(),
  updateMany: vi.fn(),
  encode: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  refresh: vi.fn(),
}));
vi.mock('@/lib/auth/session', () => ({ getCurrentUser: m.user }));
vi.mock('@/lib/db', () => ({ getDb: () => ({ homeArticle: m }) }));
vi.mock('@/lib/category-image', () => ({
  encodeCategoryImage: m.encode,
  uploadCategoryImage: m.upload,
  removeCategoryImage: m.remove,
}));
vi.mock('next/cache', () => ({ revalidatePath: m.refresh }));
const story = {
  slot: 1,
  revision: 1,
  titleFa: 'تیتر',
  titleEn: 'Heading',
  summaryFa: 'خلاصه',
  summaryEn: 'Summary',
  bodyFa: 'متن',
  bodyEn: 'Body',
};
function input(photo = false) {
  const form = new FormData();
  for (const [k, v] of Object.entries(story)) form.set(k, String(v));
  if (photo) form.set('image', new File(['test'], 'cover.webp'));
  return form;
}
beforeEach(() => {
  vi.resetAllMocks();
  m.user.mockResolvedValue({ role: 'ADMIN' });
  m.findUnique.mockResolvedValue({ revision: 1, imagePath: 'old.webp' });
  m.updateMany.mockResolvedValue({ count: 1 });
  m.upload.mockResolvedValue('new.webp');
});
it('validates bilingual articles and database IDs', () => {
  for (const patch of [
    { slot: 2147483648 },
    { slot: 0 },
    { slot: 1.5 },
    { bodyFa: '  ' },
    { summaryEn: 'x'.repeat(301) },
    { bodyEn: 'x'.repeat(30001) },
  ])
    expect(articleInput.safeParse({ ...story, ...patch }).success).toBe(false);
});
it('selects localized copy and versioned covers without exposing storage paths', () => {
  const row = { ...story, imagePath: null };
  expect(localArticle(row, 'fa')).toMatchObject({
    title: 'تیتر',
    href: '/fa/articles/1',
    minutes: 1,
    image: '/articles/sound.webp',
  });
  expect(
    localArticle({ ...row, bodyEn: 'word '.repeat(181) }, 'en'),
  ).toMatchObject({ title: 'Heading', minutes: 2 });
  expect(coverUrl({ ...row, imagePath: 'private.webp', revision: 2 })).toBe(
    '/api/articles/1/image?v=2',
  );
});
it('parses Windows text files and keeps markup as plain text', () => {
  expect(articleBlocks('First\r\n\r\n## Next\r\n<b>Text</b>')).toEqual([
    { heading: false, text: 'First' },
    { heading: true, text: 'Next' },
    { heading: false, text: '<b>Text</b>' },
  ]);
});
it.each([null, 'CUSTOMER'])('blocks unauthorized saves by %s', async (role) => {
  m.user.mockResolvedValue(role ? { role } : null);
  expect(await createArticle(input(true))).toBe('error');
  expect(await saveArticle(input(true))).toBe('error');
  expect(m.upload).not.toHaveBeenCalled();
  expect(m.updateMany).not.toHaveBeenCalled();
});
it('keeps the existing image when only text changes', async () => {
  expect(await saveArticle(input())).toBe('saved');
  expect(m.updateMany).toHaveBeenCalledWith({
    where: { slot: 1, revision: 1 },
    data: expect.objectContaining({
      imagePath: 'old.webp',
      revision: { increment: 1 },
    }),
  });
  expect(m.remove).not.toHaveBeenCalled();
  expect(m.refresh).toHaveBeenCalledTimes(4);
});
it('publishes the new cover before removing the old one', async () => {
  m.user.mockResolvedValue({ role: 'OWNER' });
  expect(await saveArticle(input(true))).toBe('saved');
  expect(m.updateMany.mock.calls[0][0].data.imagePath).toBe('new.webp');
  expect(m.remove.mock.calls).toEqual([['old.webp']]);
});
it('rejects stale drafts before uploading', async () => {
  m.findUnique.mockResolvedValue({ revision: 2 });
  expect(await saveArticle(input(true))).toBe('stale');
  expect(m.upload).not.toHaveBeenCalled();
});
it('removes only the new file when another editor wins the write', async () => {
  m.updateMany.mockResolvedValue({ count: 0 });
  expect(await saveArticle(input(true))).toBe('stale');
  expect(m.remove.mock.calls).toEqual([['new.webp']]);
  expect(m.refresh).not.toHaveBeenCalled();
});
it('preserves the published article on upload failure', async () => {
  m.upload.mockRejectedValue(new Error());
  expect(await saveArticle(input(true))).toBe('error');
  expect(m.updateMany).not.toHaveBeenCalled();
  expect(m.remove).not.toHaveBeenCalled();
});

it('shows the first three on home and pages through the archive', async () => {
  await listArticles({ take: homeArticleCount });
  expect(m.findMany).toHaveBeenCalledWith(
    expect.objectContaining({ take: 3, orderBy: { slot: 'asc' } }),
  );
  m.count.mockResolvedValue(13);
  expect(await archivePage('99')).toMatchObject({ page: 2, pageCount: 2 });
  expect(m.findMany).toHaveBeenLastCalledWith({
    take: 12,
    skip: 12,
    orderBy: { slot: 'asc' },
  });
});
it('requires a cover and lets the database assign the new slot', async () => {
  expect(await createArticle(input())).toBe('photoRequired');
  m.create.mockResolvedValue({ slot: 7 });
  expect(await createArticle(input(true))).toBe(7);
  expect(m.create.mock.calls[0][0].data).not.toHaveProperty('slot');
  expect(m.refresh).toHaveBeenCalledWith('/[locale]/(store)/articles', 'page');
});
