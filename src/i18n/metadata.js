import { BUSINESS } from "@/config/constants";
import { DEFAULT_LOCALE, LOCALES, OG_LOCALE } from "./routing";

/**
 * "/about" -> "/en/about"; "/" -> "/en".
 * @param {string} locale
 * @param {string} path internal path without a locale
 */
export function localizedPath(locale, path) {
  return path === "/" || path === "" ? `/${locale}` : `/${locale}${path}`;
}

/** Canonical for this locale, plus en / ar / x-default links. */
export function localeAlternates(locale, path) {
  const languages = Object.fromEntries(
    LOCALES.map((code) => [code, localizedPath(code, path)]),
  );
  languages["x-default"] = localizedPath(DEFAULT_LOCALE, path);
  return { canonical: localizedPath(locale, path), languages };
}

/**
 * Page metadata with the same fields the pages had before, now per locale.
 * `meta` comes from the page's own messages: title, description, and
 * optional ogTitle / ogDescription / twitterTitle / twitterDescription.
 * @param {{ locale: string, path: string, meta: Record<string, string>, twitter?: boolean, images?: object[] }} options
 */
export function pageMetadata({ locale, path, meta, twitter = true, images }) {
  const openGraph = {
    title: meta.ogTitle ?? meta.title,
    description: meta.ogDescription ?? meta.description,
    url: localizedPath(locale, path),
    siteName: BUSINESS.name,
    locale: OG_LOCALE[locale],
    alternateLocale: LOCALES.filter((code) => code !== locale).map(
      (code) => OG_LOCALE[code],
    ),
    type: "website",
    ...(images ? { images } : {}),
  };
  return {
    title: meta.title,
    description: meta.description,
    alternates: localeAlternates(locale, path),
    openGraph,
    ...(twitter
      ? {
          twitter: {
            card: "summary_large_image",
            title: meta.twitterTitle ?? meta.title,
            description: meta.twitterDescription ?? meta.description,
          },
        }
      : {}),
  };
}

/**
 * Reads a namespace's `meta` block, each value formatted with `values`
 * (for example `{ brand }`).
 * @param {((key: string, values?: object) => string) & { raw: (key: string) => object }} t a getTranslations() translator
 * @param {Record<string, string>} [values]
 */
export function readMeta(t, values) {
  return Object.fromEntries(
    Object.keys(t.raw("meta")).map((key) => [key, t(`meta.${key}`, values)]),
  );
}
