import { beforeEach, expect, it, vi } from 'vitest';
import { submitProductReview } from '@/app/[locale]/(store)/products/[slug]/review-actions';
import { submitProductQuestion } from '@/app/[locale]/(store)/products/[slug]/question-actions';
import {
  moderateProductFeedback,
  saveProductQuestionAnswer,
} from '@/app/[locale]/admin/products/review-actions';

const mocks = vi.hoisted(() => ({
  user: vi.fn(),
  findProduct: vi.fn(),
  create: vi.fn(),
  createQuestion: vi.fn(),
  update: vi.fn(),
  updateQuestion: vi.fn(),
  revalidate: vi.fn(),
}));

vi.mock('@/lib/auth/session', () => ({ getCurrentUser: mocks.user }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidate }));
vi.mock('@/lib/db', () => ({
  getDb: () => ({
    $transaction: (operation: (tx: object) => unknown) =>
      operation({
        product: { findFirst: mocks.findProduct },
        productReview: { createMany: mocks.create },
        productQuestion: { create: mocks.createQuestion },
      }),
    productReview: { updateMany: mocks.update },
    productQuestion: { updateMany: mocks.updateQuestion },
  }),
}));

function reviewForm(rating = '4', body = '  Useful for work.  ') {
  const form = new FormData();
  form.set('rating', rating);
  form.set('body', body);
  form.set('title', '  Good for work  ');
  return form;
}

function decision(value: string) {
  const form = new FormData();
  form.set('decision', value);
  return form;
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.user.mockResolvedValue({ id: 'customer', role: 'CUSTOMER' });
  mocks.findProduct.mockResolvedValue({ id: 'product' });
  mocks.create.mockResolvedValue({ count: 1 });
  mocks.update.mockResolvedValue({ count: 1 });
  mocks.createQuestion.mockResolvedValue({ id: 'question' });
  mocks.updateQuestion.mockResolvedValue({ count: 1 });
});

it('requires a title and body, saves optional details, and keeps new questions pending', async () => {
  const form = new FormData();
  form.set('title', '  Bluetooth support  ');
  expect(await submitProductQuestion('product', null, form)).toBe('invalid');
  form.set('body', 'Can I pair it with two computers?');
  mocks.user.mockResolvedValueOnce(null);
  expect(await submitProductQuestion('product', null, form)).toBe('signIn');
  expect(await submitProductQuestion('product', null, form)).toBe('submitted');
  expect(mocks.createQuestion).toHaveBeenLastCalledWith({
    data: {
      productId: 'product',
      userId: 'customer',
      title: 'Bluetooth support',
      body: 'Can I pair it with two computers?',
      details: null,
    },
    select: { id: true },
  });
  form.set('details', '  Both computers use Bluetooth.  ');
  expect(await submitProductQuestion('product', null, form)).toBe('submitted');
  expect(mocks.createQuestion).toHaveBeenLastCalledWith({
    data: expect.objectContaining({ details: 'Both computers use Bluetooth.' }),
    select: { id: true },
  });
});

it('only lets an admin approve a pending question belonging to the product', async () => {
  expect(
    await moderateProductFeedback(
      'question',
      'product',
      'question',
      'pending',
      null,
      decision('approved'),
    ),
  ).toBe('failed');
  expect(mocks.updateQuestion).not.toHaveBeenCalled();
  mocks.user.mockResolvedValueOnce({ id: 'admin', role: 'ADMIN' });
  expect(
    await moderateProductFeedback(
      'question',
      'product',
      'question',
      'pending',
      null,
      decision('approved'),
    ),
  ).toBe('saved');
  expect(mocks.updateQuestion).toHaveBeenCalledWith({
    where: {
      id: 'question',
      productId: 'product',
      approvedAt: null,
      rejectedAt: null,
    },
    data: { approvedAt: expect.any(Date), rejectedAt: null },
  });
});

it('blocks invalid ratings, anonymous users, and inactive products', async () => {
  expect(await submitProductReview('product', null, reviewForm('6'))).toBe(
    'invalid',
  );
  const withoutTitle = reviewForm();
  withoutTitle.set('title', '  ');
  expect(await submitProductReview('product', null, withoutTitle)).toBe(
    'invalid',
  );
  mocks.user.mockResolvedValueOnce(null);
  expect(await submitProductReview('product', null, reviewForm())).toBe(
    'signIn',
  );
  mocks.findProduct.mockResolvedValueOnce(null);
  expect(await submitProductReview('product', null, reviewForm())).toBe(
    'invalid',
  );
  expect(mocks.findProduct).toHaveBeenLastCalledWith({
    where: { id: 'product', status: 'ACTIVE' },
    select: { id: true },
  });
  expect(mocks.create).not.toHaveBeenCalled();
});

it('writes a pending review for the signed-in user and preserves it on duplicate submission', async () => {
  expect(await submitProductReview('product', null, reviewForm())).toBe(
    'submitted',
  );
  expect(mocks.create).toHaveBeenCalledWith({
    data: {
      productId: 'product',
      userId: 'customer',
      rating: 4,
      title: 'Good for work',
      body: 'Useful for work.',
    },
    skipDuplicates: true,
  });
  mocks.create.mockResolvedValueOnce({ count: 0 });
  expect(await submitProductReview('product', null, reviewForm())).toBe(
    'duplicate',
  );
});

it('restricts approval to admins and scopes approval to a pending review on the selected product', async () => {
  expect(
    await moderateProductFeedback(
      'review',
      'product',
      'review',
      'pending',
      null,
      decision('approved'),
    ),
  ).toBe('failed');
  expect(mocks.update).not.toHaveBeenCalled();
  mocks.user.mockResolvedValueOnce({ id: 'admin', role: 'ADMIN' });
  expect(
    await moderateProductFeedback(
      'review',
      'product',
      'review',
      'pending',
      null,
      decision('approved'),
    ),
  ).toBe('saved');
  expect(mocks.update).toHaveBeenCalledWith({
    where: {
      id: 'review',
      productId: 'product',
      approvedAt: null,
      rejectedAt: null,
    },
    data: { approvedAt: expect.any(Date), rejectedAt: null },
  });
  expect(mocks.revalidate).toHaveBeenCalledWith(
    '/[locale]/(store)/products/[slug]',
    'page',
  );
});

it('revokes an approval, rejects feedback, and blocks a stale moderation action', async () => {
  mocks.user.mockResolvedValue({ id: 'admin', role: 'ADMIN' });
  expect(
    await moderateProductFeedback(
      'review',
      'product',
      'review',
      'approved',
      null,
      decision('pending'),
    ),
  ).toBe('saved');
  expect(mocks.update).toHaveBeenLastCalledWith({
    where: {
      id: 'review',
      productId: 'product',
      approvedAt: { not: null },
      rejectedAt: null,
    },
    data: { approvedAt: null, rejectedAt: null },
  });
  expect(
    await moderateProductFeedback(
      'review',
      'product',
      'review',
      'pending',
      null,
      decision('rejected'),
    ),
  ).toBe('saved');
  expect(mocks.update).toHaveBeenLastCalledWith(
    expect.objectContaining({
      data: { approvedAt: null, rejectedAt: expect.any(Date) },
    }),
  );
  mocks.update.mockResolvedValueOnce({ count: 0 });
  expect(
    await moderateProductFeedback(
      'review',
      'product',
      'review',
      'pending',
      null,
      decision('approved'),
    ),
  ).toBe('failed');
});

it('only lets admins save and clear a scoped product question answer', async () => {
  const form = new FormData();
  form.set('answer', '  It supports Bluetooth.  ');
  expect(
    await saveProductQuestionAnswer('product', 'question', null, form),
  ).toBe('failed');
  expect(mocks.updateQuestion).not.toHaveBeenCalled();
  mocks.user.mockResolvedValue({ id: 'owner', role: 'OWNER' });
  expect(
    await saveProductQuestionAnswer('product', 'question', null, form),
  ).toBe('saved');
  expect(mocks.updateQuestion).toHaveBeenLastCalledWith({
    where: { id: 'question', productId: 'product' },
    data: { answer: 'It supports Bluetooth.' },
  });
  form.set('answer', ' ');
  expect(
    await saveProductQuestionAnswer('product', 'question', null, form),
  ).toBe('saved');
  expect(mocks.updateQuestion).toHaveBeenLastCalledWith(
    expect.objectContaining({ data: { answer: null } }),
  );
});
