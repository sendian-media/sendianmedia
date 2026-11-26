import { LOCALES, type Locale } from '../../schemas/content.ts';

export { LOCALES };
export type { Locale };

export function tr(locale: Locale, en: string, ar: string): string {
  return locale === 'ar' ? ar : en;
}

export function oppositeLocale(locale: Locale): Locale {
  return locale === 'ar' ? 'en' : 'ar';
}

export function localePath(locale: Locale, path = ''): string {
  const clean = path.replace(/^\/+|\/+$/g, '');
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

export function htmlDir(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}
