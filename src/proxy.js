import { NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { ADMIN_PUBLIC_BASE_URL } from "@/config/constants";
import { blogDetailPath, fetchBlogPost, isBlogSlug } from "@/lib/blog/blogApi";
import { careerDetailSlug, isPublicJobSlug } from "@/lib/business/careers";
import { routing, toLocale } from "@/i18n/routing";

const handleLocale = createMiddleware(routing);

/** First path segment when it is a site locale, else English. */
function pathLocale(pathname) {
  return toLocale(pathname.split("/")[1]);
}

function hasLocalePrefix(pathname) {
  return routing.locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
}

function missingJob(request) {
  const url = request.nextUrl.clone();
  url.pathname = `/${pathLocale(request.nextUrl.pathname)}/job-not-found`;
  url.search = "";
  return NextResponse.rewrite(url, { status: 404 });
}

/** Shows the blog 404 page with a real HTTP 404. */
function missingBlogPost(request, locale) {
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}/blog-not-found`;
  url.search = "";
  return NextResponse.rewrite(url, { status: 404 });
}

/** Real 404 for a missing post or language; real 301 when the admin renamed the post. */
async function blogPostResponse(request, { locale, slug }) {
  if (!isBlogSlug(slug)) return missingBlogPost(request, locale);
  try {
    const result = await fetchBlogPost(slug, locale);
    if (result.status === "missing") return missingBlogPost(request, locale);
    if (result.status === "moved") {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/blog/${result.slug}`;
      return NextResponse.redirect(url, 301);
    }
  } catch {
    // Admin unreachable: let the page try (it shows its own load error).
  }
  return handleLocale(request);
}

/**
 * 1. Paths without /en or /ar redirect to /en (old links keep working).
 * 2. A job page whose slug the admin API does not know answers HTTP 404.
 * 3. A blog post that is missing (or not in this language) answers HTTP 404;
 *    a renamed post answers 301 to its new address.
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const prefetch = request.headers.get("next-router-prefetch") === "1";
  const blogPost = blogDetailPath(pathname);
  if (blogPost && !prefetch) return blogPostResponse(request, blogPost);

  const slug = careerDetailSlug(pathname);

  // Old /careers/x links first redirect to /en/careers/x; the job check runs there.
  if (!slug || !hasLocalePrefix(pathname) || prefetch) {
    return handleLocale(request);
  }
  if (!isPublicJobSlug(slug)) return missingJob(request);

  try {
    const res = await fetch(
      `${ADMIN_PUBLIC_BASE_URL}/api/public/jobs/${encodeURIComponent(slug)}`,
      { cache: "no-store", headers: { accept: "application/json" } }
    );
    if (res.status === 404) return missingJob(request);
  } catch {
    return handleLocale(request);
  }

  return handleLocale(request);
}

export const config = {
  // Every page path. Skips API routes, Next internals, Vercel internals, and files with a dot.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
