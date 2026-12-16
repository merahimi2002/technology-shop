import { createElement, type ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { ProductQuestions } from '@/components/store/product-questions';
import en from '@/messages/en.json';
import fa from '@/messages/fa.json';

vi.mock('@/components/store/product-question-form', () => ({
  ProductQuestionForm: () => null,
}));

const question = {
  body: 'Example question',
  createdAt: new Date('2026-12-01T12:00:00Z'),
  answer: null,
  user: { name: 'Customer' },
};

const answer = 'Yes, this product supports Bluetooth.';
const questions: ComponentProps<typeof ProductQuestions>['questions'] = [
  { ...question, id: 'one', title: 'First question', status: 'pending' },
  {
    ...question,
    id: 'two',
    title: 'Second question',
    status: 'approved',
    answer,
  },
  { ...question, id: 'three', title: 'Third question', status: 'rejected' },
  { ...question, id: 'four', title: 'Public question' },
];

it.each([
  {
    locale: 'en' as const,
    messages: en,
    visibility: 'Only you can see this question on the storefront.',
    body: question.body,
  },
  {
    locale: 'fa' as const,
    messages: fa,
    visibility: 'در فروشگاه، فقط شما می‌توانید این پرسش را ببینید.',
    body: 'این محصول به چند دستگاه وصل می‌شود؟',
  },
])(
  'shows each of the customer’s statuses in its own card ($locale)',
  ({ locale, messages, visibility, body }) => {
    const html = renderToStaticMarkup(
      createElement(ProductQuestions, {
        locale,
        productId: 'product',
        questions: questions.map((entry) => ({ ...entry, body })),
      }),
    );
    const cards = html.match(/<li\b[\s\S]*?<\/li>/g) ?? [];
    const { questionSubmitted, questionPublished, questionRejected } =
      messages.productDetails;

    expect(cards).toHaveLength(4);
    expect(cards[0]).toContain(questionSubmitted);
    expect(cards[0]).toContain(visibility);
    expect(cards[1]).toContain(questionPublished);
    expect(cards[1]).not.toContain(visibility);
    expect(cards[2]).toContain(questionRejected);
    expect(cards[2]).toContain(visibility);
    expect(cards[3]).not.toContain('role="status"');
    expect(html.match(/<ul\b/g)).toHaveLength(1);
    expect(cards[1]).toContain(messages.brand.name);
    expect(cards[1]).toContain(answer);
    expect(cards[1].indexOf(questionPublished)).toBeGreaterThan(
      cards[1].indexOf(answer),
    );
  },
);

it.each([
  { locale: 'en', visible: [0, 2, 4], hidden: [1, 3] },
  { locale: 'fa', visible: [1, 3, 4], hidden: [0, 2] },
])(
  'filters question threads by language ($locale)',
  ({ locale, visible, hidden }) => {
    const entries = [
      { ...question, id: 'one', title: 'English question', answer },
      {
        ...question,
        id: 'two',
        title: 'پرسش فارسی',
        body: 'این مدل بلوتوث دارد؟',
        answer: 'بله، این مدل بلوتوث دارد.',
      },
      {
        ...question,
        id: 'three',
        title: 'Mixed-language thread',
        answer: 'بله، ارسال داریم.',
      },
      {
        ...question,
        id: 'four',
        title: 'USB-C?',
        body: 'USB-C؟',
        answer: 'بله، درگاه دارد.',
      },
      { ...question, id: 'five', title: '۴۲؟', body: '۴۲؟' },
    ];
    const html = renderToStaticMarkup(
      createElement(ProductQuestions, {
        locale,
        productId: 'product',
        questions: entries,
      }),
    );
    for (const index of visible) {
      const entry = entries[index];
      expect(html).toContain(entry.title);
      if (entry.answer) expect(html).toContain(entry.answer);
    }
    for (const index of hidden) {
      expect(html).not.toContain(entries[index].title);
    }
  },
);
