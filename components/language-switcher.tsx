'use client';

import { useRef, type MouseEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { LanguageFlag } from '@/components/language-flag';
import { prepareLocaleMotion, holdCategoryBanner } from '@/lib/locale-motion';

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations('language');
  const changing = useRef(false);
  const pathname = usePathname();
  const router = useRouter();
  const pagePath = pathname.replace(/^\/(fa|en)(?=\/|$)/, '');
  const target =
    locale === 'en' ? (pagePath ? `/fa${pagePath}` : '/') : `/en${pagePath}`;
  async function changeLanguage(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    if (changing.current) return;
    const { search, hash } = window.location;
    if (hash) {
      window.location.assign(`${target}${search}${hash}`);
      return;
    }
    changing.current = true;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    try {
      const bannerReady = holdCategoryBanner(locale === 'fa' ? 'en' : 'fa');
      const finished = prepareLocaleMotion(reduced);
      router.push(`${target}${search}`, { scroll: false });
      await Promise.all([finished, bannerReady]);
    } finally {
      changing.current = false;
    }
  }
  return (
    <a
      href={target}
      hrefLang={locale === 'en' ? 'fa' : 'en'}
      onClick={changeLanguage}
      className="btn btn-ghost btn-circle h-8 min-h-8 w-8 p-1"
      aria-label={locale === 'en' ? t('switchToPersian') : t('switchToEnglish')}
    >
      <LanguageFlag locale={locale === 'en' ? 'fa' : 'en'} />
    </a>
  );
}
