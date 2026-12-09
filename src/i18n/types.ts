export type Locale = 'en' | 'zh';

export type Localized<T> = Record<Locale, T>;

export const LOCALES: Locale[] = ['zh', 'en'];

export const DEFAULT_LOCALE: Locale = 'zh';

export const isLocale = (x: unknown): x is Locale => x === 'en' || x === 'zh';

export const pick = <T,>(value: Localized<T>, locale: Locale): T => value[locale];
