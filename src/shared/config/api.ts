import { getApiLanguage, type AppLocale } from "@/src/i18n/locales";

export const API_BASE_URL = "https://osama.premiumasp.net/";
//
export function getApiUrl(path = "") {
  const baseUrl = API_BASE_URL.endsWith("/")
    ? API_BASE_URL
    : `${API_BASE_URL}/`;

  return new URL(path.replace(/^\//, ""), baseUrl).toString();
}

export function getLanguageHeaders(locale?: AppLocale | string) {
  return {
    "Accept-Language": getApiLanguage(locale),
  };
}

export function getImageUrl(imageUrl: string | null | undefined) {
  const cleaned = typeof imageUrl === "string" ? imageUrl.trim().replace(/\\/g, "/") : "";

  if (!cleaned || cleaned === "null" || cleaned === "undefined") {
    return "";
  }

  if (/^(https?:|blob:|data:)/i.test(cleaned)) {
    return cleaned;
  }

  return getApiUrl(cleaned);
}
