import { BASE_URL } from "@/config/constants";
import { getBlogSitemapCached } from "@/lib/blog/blogCache";
import { blogPostPath } from "@/lib/blog/blogContent";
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
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/imprint", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms-of-use", changeFrequency: "yearly", priority: 0.3 },
  { path: "/cookie-notice", changeFrequency: "yearly", priority: 0.3 },
];

/** One entry per guide and language it has; alternates list only those languages. */
function blogEntries(posts, fallbackDate) {
  return posts.flatMap(({ slug, locales, updatedAt }) => {
    const languages = Object.fromEntries(
      locales.map((locale) => [locale, `${BASE_URL}${localizedPath(locale, blogPostPath(slug))}`]),
    );
    return locales.map((locale) => ({
      url: languages[locale],
      lastModified: updatedAt || fallbackDate,
      changeFrequency: "monthly",
      priority: 0.6,
      alternates: { languages },
    }));
  });
}

export default async function sitemap() {
  const [{ iso }, posts] = await Promise.all([
    getPrerenderClock(),
    // A blog API failure must not break the sitemap for the other pages.
    getBlogSitemapCached().catch(() => []),
  ]);
  const lastModified = iso;

  // One entry per page and language; each lists both languages as alternates.
  const pages = routes.flatMap(({ path, changeFrequency, priority }) => {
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
  return [...pages, ...blogEntries(posts, lastModified)];
}
