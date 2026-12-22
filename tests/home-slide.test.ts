import { beforeEach, expect, it, vi } from 'vitest';
import {
  saveSlide,
  deleteSlide,
} from '@/app/[locale]/admin/slider-products/actions';
import { localizedSlide, slideInput } from '@/lib/home-slide';
const m = vi.hoisted(() => ({
  user: vi.fn(),
  findUnique: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
  delete: vi.fn(),
  remove: vi.fn(),
  upload: vi.fn(),
}));
vi.mock('@/lib/auth/session', () => ({ getCurrentUser: m.user }));
vi.mock('@/lib/db', () => ({ getDb: () => ({ homeSlide: m }) }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/category-image', () => ({
  encodeCategoryImage: vi.fn(),
  uploadCategoryImage: m.upload,
  removeCategoryImage: m.remove,
}));
function photo() {
  const form = new FormData();
  form.set('image', new File(['test'], 'slide.png'));
  return form;
}
beforeEach(() => {
  vi.resetAllMocks();
  m.user.mockResolvedValue({ role: 'ADMIN' });
  m.upload.mockResolvedValue('new.webp');
  m.findUnique.mockResolvedValue({
    id: 's',
    imagePath: 'old.webp',
    updatedAt: new Date(),
  });
});
it('publishes a single photo without copy, products or categories', async () => {
  expect(await saveSlide(null, photo())).toBe('saved');
  expect(m.create.mock.calls[0][0].data).toEqual({
    ...slideInput.parse({}),
    imagePath: 'new.webp',
  });
});
it('requires a photo for a new slide', async () => {
  expect(await saveSlide(null, new FormData())).toBe('photoRequired');
  expect(m.create).not.toHaveBeenCalled();
});
it('keeps the previous file if an update fails', async () => {
  m.update.mockRejectedValue(new Error());
  expect(await saveSlide('s', photo())).toBe('error');
  expect(m.remove.mock.calls).toEqual([['new.webp']]);
});
it('cleans up the replaced file after saving', async () => {
  expect(await saveSlide('s', photo())).toBe('saved');
  expect(m.remove.mock.calls).toEqual([['old.webp']]);
});
it('blocks customer uploads and deletes', async () => {
  m.user.mockResolvedValue({ role: 'CUSTOMER' });
  expect(await saveSlide(null, photo())).toBe('error');
  expect(await deleteSlide('s')).toBe('error');
  expect(m.upload).not.toHaveBeenCalled();
  expect(m.delete).not.toHaveBeenCalled();
});
it('requires a safe link with a button label', () => {
  for (const href of [
    '',
    '//other.test',
    'javascript:alert(1)',
    '/\\other.test',
  ])
    expect(slideInput.safeParse({ buttonFa: 'خرید', href }).success).toBe(
      false,
    );
  const data = slideInput.parse({
    buttonFa: 'خرید',
    href: '/fa',
    titleFa: 'اپل',
    titleEn: 'Apple',
  });
  const item = {
    ...data,
    id: 's',
    imagePath: 'private.webp',
    updatedAt: new Date(),
  };
  expect(localizedSlide(item, 'en')).toMatchObject({
    title: 'Apple',
    button: 'خرید',
    href: '/fa',
  });
  expect(localizedSlide(item, 'fa').title).toBe('اپل');
  for (const locale of ['fa', 'en']) {
    expect(
      localizedSlide({ ...item, href: '/products?brand=apple' }, locale).href,
    ).toBe('/' + locale + '/products?brand=apple');
    expect(
      localizedSlide({ ...item, href: '/products/example' }, locale).href,
    ).toBe(`/${locale}/products/example`);
  }
});
