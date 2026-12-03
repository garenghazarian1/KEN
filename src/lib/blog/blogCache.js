import { cacheLife, cacheTag } from "next/cache";
import { BLOG_CACHE_TAG } from "@/config/blog";
import { fetchBlogList, fetchBlogPost, fetchBlogSitemap } from "./blogApi";

/*
 * Cached blog reads for pages and the sitemap. Errors throw, so a failed
 * answer is never stored. The admin ping (POST /api/revalidate) expires the
 * tag at once; without a ping an answer refreshes after about a minute.
 */

export async function getBlogListCached(locale, page) {
  "use cache";
  cacheLife("minutes");
  cacheTag(BLOG_CACHE_TAG);
  return fetchBlogList(locale, page);
}

export async function getBlogPostCached(slug, locale) {
  "use cache";
  cacheLife("minutes");
  cacheTag(BLOG_CACHE_TAG);
  return fetchBlogPost(slug, locale);
}

export async function getBlogSitemapCached() {
  "use cache";
  cacheLife("minutes");
  cacheTag(BLOG_CACHE_TAG);
  return fetchBlogSitemap();
}
