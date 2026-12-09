import type { Locale } from './types';

export const homePath = (locale: Locale) => `/${locale}`;

export const atomPath = (locale: Locale, slug: string) => `/${locale}/a/${slug}`;

export const creditsPath = (locale: Locale) => `/${locale}/credits`;

/** Swap /en/... ↔ /zh/... without touching the rest of the path. */
export const switchLocalePath = (pathname: string, locale: Locale) => {
  const parts = pathname.split('/');
  if (parts.length > 1) parts[1] = locale;
  return parts.join('/') || `/${locale}`;
};
