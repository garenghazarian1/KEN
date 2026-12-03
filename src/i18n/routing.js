import { defineRouting } from "next-intl/routing";

/**
 * English is the main language. Arabic shows only when the visitor picks it
 * with the language control, so there is no browser-language detection and
 * no locale cookie: every internal link keeps the /en or /ar prefix.
 */
export const routing = defineRouting({
  locales: ["en", "ar"],
  defaultLocale: "en",
  localePrefix: "always",
  localeDetection: false,
  localeCookie: false,
});

export const LOCALES = routing.locales;
export const DEFAULT_LOCALE = routing.defaultLocale;

/** @param {unknown} value */
export function isLocale(value) {
  return typeof value === "string" && LOCALES.includes(value);
}

/** Unknown or missing values fall back to English. */
export function toLocale(value) {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** @param {string} locale */
export function localeDir(locale) {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Open Graph locale per site locale. */
export const OG_LOCALE = { en: "en_US", ar: "ar_AE" };
