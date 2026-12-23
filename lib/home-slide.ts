import { z } from 'zod';
import type { HomeSlide } from '@/generated/prisma/client';

export function validSlideLink(value: string) {
  if (!value) return true;
  if (
    /[\\\s]/u.test(value) ||
    Array.from(value).some((char) => char.charCodeAt(0) < 32)
  )
    return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    const url = new URL(value);
    return value.startsWith('https://') && !url.username && !url.password;
  } catch {
    return false;
  }
}
const text = (max: number) => z.string().trim().max(max).default('');
export const slideInput = z
  .object({
    position: z.coerce.number().int().positive().max(2147483647).default(1),
    titleFa: text(90),
    titleEn: text(90),
    subtitleFa: text(100),
    subtitleEn: text(100),
    descriptionFa: text(400),
    descriptionEn: text(400),
    buttonFa: text(50),
    buttonEn: text(50),
    href: text(1024),
  })
  .refine(
    (v) =>
      validSlideLink(v.href) &&
      Boolean(v.href) === Boolean(v.buttonFa || v.buttonEn),
    { path: ['href'] },
  );

export function slideImage(slide: HomeSlide, draft = false) {
  return (
    '/api/slides/' +
    slide.id +
    '/image?v=' +
    slide.updatedAt.getTime() +
    (draft ? '&draft=1' : '')
  );
}

export function localizedSlide(
  slide: HomeSlide,
  locale: string,
  draft = false,
) {
  const pick = (fa: string, en: string) =>
    locale === 'fa' ? fa || en : en || fa;
  return {
    id: slide.id,
    image: slideImage(slide, draft),
    title: pick(slide.titleFa, slide.titleEn),
    subtitle: pick(slide.subtitleFa, slide.subtitleEn),
    description: pick(slide.descriptionFa, slide.descriptionEn),
    button: pick(slide.buttonFa, slide.buttonEn),
    href: /^\/products(?:[/?#]|$)/.test(slide.href)
      ? `/${locale}${slide.href}`
      : slide.href,
  };
}
