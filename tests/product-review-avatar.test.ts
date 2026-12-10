import { beforeEach, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/products/reviews/[id]/avatar/route';
import { GET as getQuestionAvatar } from '@/app/api/products/questions/[id]/avatar/route';

const { findReview, findQuestion } = vi.hoisted(() => ({
  findReview: vi.fn(),
  findQuestion: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/db', () => ({
  getDb: () => ({
    productReview: { findFirst: findReview },
    productQuestion: { findFirst: findQuestion },
  }),
}));

function requestAvatar(id = 'review-id') {
  return GET(new Request('http://localhost'), {
    params: Promise.resolve({ id }),
  });
}

beforeEach(() => {
  findReview.mockReset();
  findQuestion.mockReset();
});

it('serves an uploaded avatar scoped to a published review', async () => {
  findReview.mockResolvedValue({
    user: { image: 'data:image/webp;base64,UkVWSUVX' },
  });
  const response = await requestAvatar();
  expect(findReview).toHaveBeenCalledWith(
    expect.objectContaining({
      where: {
        id: 'review-id',
        approvedAt: { not: null },
        product: { status: 'ACTIVE' },
        user: { disabledAt: null },
      },
    }),
  );
  expect(response.status).toBe(200);
  expect(response.headers.get('Content-Type')).toBe('image/webp');
  expect(response.headers.get('Cache-Control')).toBe('no-store');
  expect(await response.text()).toBe('REVIEW');
});

it('serves a question avatar only through the approved question lookup', async () => {
  const request = () =>
    getQuestionAvatar(new Request('http://localhost'), {
      params: Promise.resolve({ id: 'question-id' }),
    });
  findQuestion.mockResolvedValueOnce(null).mockResolvedValueOnce({
    user: { image: 'data:image/webp;base64,UkVWSUVX' },
  });
  expect((await request()).status).toBe(404);
  const response = await request();
  expect(response.status).toBe(200);
  expect(response.headers.get('Content-Type')).toBe('image/webp');
  expect(findReview).not.toHaveBeenCalled();
  expect(findQuestion).toHaveBeenLastCalledWith(
    expect.objectContaining({
      where: {
        id: 'question-id',
        approvedAt: { not: null },
        product: { status: 'ACTIVE' },
        user: { disabledAt: null },
      },
    }),
  );
});

it('falls back when the avatar or published review is unavailable', async () => {
  findReview.mockResolvedValueOnce(null).mockResolvedValueOnce({
    user: { image: 'https://example.invalid/avatar' },
  });
  expect((await requestAvatar()).status).toBe(404);
  expect((await requestAvatar()).status).toBe(404);
  findReview.mockClear();
  expect((await requestAvatar('invalid/review')).status).toBe(404);
  expect(findReview).not.toHaveBeenCalled();
});
