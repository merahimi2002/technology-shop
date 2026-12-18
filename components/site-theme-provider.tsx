import type { ReactNode } from 'react';
import { ThemeProvider } from '@/components/theme-provider';
import { getSiteThemesForLayout } from '@/lib/site-settings';
export async function SiteThemeProvider({ children }: { children: ReactNode }) {
  const themes = await getSiteThemesForLayout();
  return <ThemeProvider siteThemes={themes}>{children}</ThemeProvider>;
}
