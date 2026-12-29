import { it, expect, vi, beforeEach } from 'vitest';
import { initialLayout, layoutSchema, moveBlock } from '@/lib/home-layout';
import { saveLayout } from '@/app/[locale]/admin/content/home/actions';
const mock = vi.hoisted(() => ({
  allowed: vi.fn(),
  readLayout: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  revalidate: vi.fn(),
}));
vi.mock('@/lib/home-layout-data', () => mock);
vi.mock('@/lib/db', () => ({ getDb: () => ({ homepageLayout: mock }) }));
vi.mock('next/cache', () => ({ revalidatePath: mock.revalidate }));
const next = moveBlock(initialLayout, 0, 3);
beforeEach(() => {
  vi.clearAllMocks();
  mock.allowed.mockResolvedValue(true);
  mock.readLayout.mockResolvedValue({
    version: 0,
    draft: initialLayout,
    published: initialLayout,
    previous: null,
  });
});
it('keeps the original order and validates independent copies', () => {
  expect(initialLayout.map((m) => m.kind)).toEqual([
    'slider',
    'categories',
    'latest',
    'best',
    'readings',
    'showcase',
  ]);
  expect(next[3]).toBe(initialLayout[0]);
  expect(layoutSchema.safeParse([...next, next[0]]).success).toBe(false);
  expect(
    layoutSchema.safeParse([...next, { ...next[0], id: 'copy' }]).success,
  ).toBe(true);
  expect(
    layoutSchema.safeParse([{ ...next[0], kind: 'unknown' }]).success,
  ).toBe(false);
});
it('rejects unauthorized writes, empty publication and stale versions', async () => {
  mock.allowed.mockResolvedValueOnce(false);
  expect(await saveLayout(next, 0, true)).toBeNull();
  expect(await saveLayout([], 0, true)).toBeNull();
  expect(await saveLayout(next, 3, true)).toBeNull();
  expect(mock.create).not.toHaveBeenCalled();
  expect(mock.update).not.toHaveBeenCalled();
});
it('keeps drafts private and restores the preceding publication', async () => {
  const draft = await saveLayout(next, 0, false);
  expect(draft?.published).toEqual(initialLayout);
  expect(mock.revalidate).not.toHaveBeenCalled();
  mock.readLayout.mockResolvedValue(draft);
  const live = await saveLayout(next, 1, true);
  expect(live?.published).toEqual(next);
  expect(mock.update).toHaveBeenCalledWith(
    expect.objectContaining({ where: { id: 'home', version: 1 } }),
  );
  mock.readLayout.mockResolvedValue(live);
  expect((await saveLayout(live?.previous, 2, true))?.published).toEqual(
    initialLayout,
  );
  expect(mock.revalidate).toHaveBeenCalledTimes(2);
});

it('selects the homepage slider by default and retains explicit slider choices', () => {
  const block = initialLayout.find((m) => m.kind === 'slider')!;
  expect(block.sliderId).toBe('home');
  expect(
    layoutSchema.parse([{ ...block, sliderId: 'campaign' }])[0].sliderId,
  ).toBe('campaign');
  expect(
    layoutSchema.safeParse([{ ...block, sliderId: undefined }]).success,
  ).toBe(true);
  expect(
    layoutSchema.safeParse([{ ...block, sliderId: '../wrong' }]).success,
  ).toBe(false);
});
