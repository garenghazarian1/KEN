import { BASE_URL } from "@/config/constants";
import { getPrerenderClock } from "@/lib/business/prerenderClock";
import { localizedPath } from "@/i18n/metadata";
import { LOCALES } from "@/i18n/routing";

const routes = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/services", changeFrequency: "weekly", priority: 0.9 },
  { path: "/services/how-to-book", changeFrequency: "monthly", priority: 0.8 },
  { path: "/offers", changeFrequency: "monthly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/gallery", changeFrequency: "monthly", priority: 0.7 },
  { path: "/drinks", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  { path: "/careers", changeFrequency: "weekly", priority: 0.7 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/imprint", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms-of-use", changeFrequency: "yearly", priority: 0.3 },
  { path: "/cookie-notice", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap() {
  const { iso } = await getPrerenderClock();
  const lastModified = iso;

  // One entry per page and language; each lists both languages as alternates.
  return routes.flatMap(({ path, changeFrequency, priority }) => {
    const languages = Object.fromEntries(
      LOCALES.map((locale) => [locale, `${BASE_URL}${localizedPath(locale, path || "/")}`]),
    );
    return LOCALES.map((locale) => ({
      url: languages[locale],
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });
}
