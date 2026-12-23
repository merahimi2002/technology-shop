import {
  isSliderSelection,
  isSliderDraft,
  sliderContext,
} from '@/lib/home-products';
import { z } from 'zod';
import type { HomeArticle } from '@/generated/prisma/client';

export const articleFields = { title: 140, summary: 300, body: 30000 } as const;
const field = (key: keyof typeof articleFields) =>
  z.string().trim().min(1).max(articleFields[key]);
export const articleInput = z.object({
  slot: z.coerce.number().int().positive().max(2147483647),
  revision: z.coerce.number().int().positive(),
  titleFa: field('title'),
  titleEn: field('title'),
  summaryFa: field('summary'),
  summaryEn: field('summary'),
  bodyFa: field('body'),
  bodyEn: field('body'),
});
export const newArticleInput = articleInput.omit({
  slot: true,
  revision: true,
});
export function validArticleSlot(value: string) {
  return /^[1-9]\d{0,9}$/.test(value) && Number(value) <= 2147483647;
}
export function coverUrl(
  article: Pick<HomeArticle, 'slot' | 'imagePath' | 'revision'>,
  draft = false,
) {
  if (article.imagePath)
    return (
      '/api/articles/' +
      article.slot +
      '/image?v=' +
      article.revision +
      (draft ? '&draft=1' : '')
    );
  return (
    '/articles/' +
    ['sound', 'desk', 'photo', 'keys', 'display', 'tablet'][article.slot - 1] +
    '.webp'
  );
}
export function localArticle(
  article: HomeArticle,
  locale: string,
  draft = false,
) {
  const fa = locale === 'fa';
  const body = fa ? article.bodyFa : article.bodyEn;
  return {
    slot: article.slot,
    href:
      '/' + locale + '/articles/' + article.slot + (draft ? '?draft=1' : ''),
    image: coverUrl(article, draft),
    title: fa ? article.titleFa : article.titleEn,
    summary: fa ? article.summaryFa : article.summaryEn,
    body,
    minutes: Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 180)),
  };
}
export function articleBlocks(text: string) {
  return text
    .trim()
    .split(/\r?\n\s*\r?\n|\r?\n(?=## )/)
    .flatMap((block) => {
      const heading = block.startsWith('## ');
      if (!heading) return [{ heading: false, text: block.trim() }];
      const [title, ...lines] = block.slice(3).split(/\r?\n/);
      const rest = lines.join('\n').trim();
      return [
        { heading: true, text: title.trim() },
        ...(rest ? [{ heading: false, text: rest }] : []),
      ];
    });
}

export function readingSelection(input: unknown, allowEmpty = false) {
  if (!isSliderDraft(input) || (!allowEmpty && !isSliderSelection(input)))
    return null;
  const { ids, count } = input;
  return ids.every((id) => (allowEmpty && id === '') || validArticleSlot(id))
    ? { ids, count }
    : null;
}
export function readingContext(value: unknown) {
  const context = sliderContext(value);
  if (
    !context ||
    !readingSelection({ ids: context.ids, count: context.ids.length }, true)
  )
    return null;
  return context;
}
