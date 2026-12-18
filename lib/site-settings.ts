import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import { getDb } from '@/lib/db';
import { DEFAULT_SITE_THEMES, isThemeSelection } from '@/lib/site-theme';
const readSiteThemes = cache(async () => {
  const settings = await getDb().siteSettings.findUnique({
    where: { id: 'site' },
    select: { themes: true },
  });
  return isThemeSelection(settings?.themes)
    ? settings.themes
    : DEFAULT_SITE_THEMES;
});

export async function getSiteThemes() {
  await connection();
  return readSiteThemes();
}

export async function getSiteThemesForLayout() {
  await connection();
  return readSiteThemes().catch(() => DEFAULT_SITE_THEMES);
}
