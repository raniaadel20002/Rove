export const locales = [
  "en",
  "de",
] as const;

export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = "en";

// Only the language codes the API actually accepts for supported locales
export const apiLanguages = ["en", "ru"] as const;

export type ApiLanguage = (typeof apiLanguages)[number];

export const apiLanguageByLocale: Record<AppLocale, ApiLanguage> = {
  en: "en",
  de: "ru", // API doesn't support "de"; use its agreed fallback
};

export function isAppLocale(locale: string): locale is AppLocale {
  return locales.includes(locale as AppLocale);
}

export function getApiLanguage(locale?: string): ApiLanguage {
  return locale && isAppLocale(locale)
    ? apiLanguageByLocale[locale]
    : apiLanguageByLocale[defaultLocale];
}
