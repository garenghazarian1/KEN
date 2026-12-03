import { NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { ADMIN_PUBLIC_BASE_URL } from "@/config/constants";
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

/**
 * 1. Paths without /en or /ar redirect to /en (old links keep working).
 * 2. A job page whose slug the admin API does not know answers HTTP 404.
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const slug = careerDetailSlug(pathname);

  // Old /careers/x links first redirect to /en/careers/x; the job check runs there.
  if (
    !slug ||
    !hasLocalePrefix(pathname) ||
    request.headers.get("next-router-prefetch") === "1"
  ) {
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
