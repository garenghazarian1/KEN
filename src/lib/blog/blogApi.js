/*
 * Raw reads of the admin blog API (no cache). The proxy uses these, so this
 * file must not import next/cache. Pages use the cached copies in blogCache.js.
 */
import { ADMIN_PUBLIC_BASE_URL, BUSINESS_SLUG } from "@/config/constants";
import { BLOG_MAX_PAGE, BLOG_PAGE_SIZE } from "@/config/blog";
import { isLocale, LOCALES } from "@/i18n/routing";

/** Same shape the admin uses for a post slug: lowercase letters, digits, hyphens. */
const BLOG_SLUG_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

export function isBlogSlug(slug) {
  return typeof slug === "string" && slug.length <= 200 && BLOG_SLUG_RE.test(slug);
}

const BLOG_DETAIL_RE = new RegExp(`^/(${LOCALES.join("|")})/blog/([^/]+)$`);

/** `{ locale, slug }` for a post path such as /ar/blog/how-to-book. Other paths return null. */
export function blogDetailPath(pathname) {
  if (typeof pathname !== "string") return null;
  const match = pathname.match(BLOG_DETAIL_RE);
  if (!match) return null;
  try {
    return { locale: match[1], slug: decodeURIComponent(match[2]) };
  } catch {
    return null;
  }
}

/** `?page=` as a list page number. Missing = 1. Not a valid page = null. */
export function blogPageNumber(value) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === undefined || raw === null || raw === "") return 1;
  if (!/^\d+$/.test(String(raw))) return null;
  const page = Number(raw);
  return page >= 1 && page <= BLOG_MAX_PAGE ? page : null;
}

function blogUrl(path, params = {}) {
  const url = new URL(
    `${ADMIN_PUBLIC_BASE_URL}/api/public/businesses/${encodeURIComponent(BUSINESS_SLUG)}${path}`,
  );
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  return url.toString();
}

const FETCH_OPTIONS = { cache: "no-store", headers: { accept: "application/json" } };

async function failure(res, fallback) {
  let message = fallback;
  try {
    const body = await res.json();
    if (body?.message) message = body.message;
  } catch {
    // Non-JSON body; keep the fallback.
  }
  const error = new Error(message);
  error.status = res.status;
  return error;
}

/**
 * One post in one language, straight from the admin (no cache).
 * 404 = missing (no post, a draft, deleted, or no text in this language).
 * 301 = the admin gave the post a new slug; the body names it.
 * @returns {Promise<{ status: "ok", post: object } | { status: "missing" } | { status: "moved", slug: string }>}
 */
export async function fetchBlogPost(slug, locale) {
  if (!isBlogSlug(slug) || !isLocale(locale)) return { status: "missing" };
  // "manual": read the 301 ourselves; following it would show the post under the old address.
  const res = await fetch(blogUrl(`/blog/${encodeURIComponent(slug)}`, { locale }), {
    ...FETCH_OPTIONS,
    redirect: "manual",
  });
  if (res.status === 404) return { status: "missing" };
  if (res.status === 301) {
    const body = await res.json().catch(() => null);
    return isBlogSlug(body?.slug) && body.slug !== slug
      ? { status: "moved", slug: body.slug }
      : { status: "missing" };
  }
  if (!res.ok) throw await failure(res, "Could not load the post.");
  return { status: "ok", post: await res.json() };
}

/** One list page, straight from the admin (no cache). */
export async function fetchBlogList(locale, page) {
  const res = await fetch(blogUrl("/blog", { locale, page, limit: BLOG_PAGE_SIZE }), FETCH_OPTIONS);
  if (!res.ok) throw await failure(res, "Could not load the blog.");
  const data = await res.json();
  return {
    posts: Array.isArray(data.posts) ? data.posts : [],
    total: Number.isFinite(data.total) ? data.total : 0,
    page: Number.isFinite(data.page) ? data.page : page,
    limit: Number.isFinite(data.limit) && data.limit > 0 ? data.limit : BLOG_PAGE_SIZE,
  };
}

/** Every public slug with its languages, straight from the admin (no cache). */
export async function fetchBlogSitemap() {
  const res = await fetch(blogUrl("/blog-sitemap"), FETCH_OPTIONS);
  if (!res.ok) throw await failure(res, "Could not load the blog sitemap.");
  const data = await res.json();
  if (!Array.isArray(data.posts)) return [];
  return data.posts
    .filter((post) => isBlogSlug(post?.slug) && Array.isArray(post.locales))
    .map((post) => ({
      slug: post.slug,
      locales: post.locales.filter(isLocale),
      updatedAt: typeof post.updatedAt === "string" ? post.updatedAt : null,
    }))
    .filter((post) => post.locales.length > 0);
}
