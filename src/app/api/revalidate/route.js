import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { BLOG_CACHE_TAG } from "@/config/blog";
import { isBlogPing, isRevalidateSecret } from "@/lib/blog/blogRevalidate";

const NO_STORE = { "Cache-Control": "no-store" };

function answer(status, body) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

/**
 * POST /api/revalidate — the admin pings this when a live blog post changes.
 * Header `x-revalidate-secret` must equal BLOG_REVALIDATE_SECRET (Vercel env).
 * Body `{ type: "blog", slug, locales }`. Expires every cached blog answer
 * (lists, posts, sitemap); the next visit loads fresh data.
 */
export async function POST(request) {
  const secret = process.env.BLOG_REVALIDATE_SECRET;
  if (!secret) {
    return answer(503, { code: "NOT_CONFIGURED", message: "Revalidation is not set up." });
  }
  if (!isRevalidateSecret(request.headers.get("x-revalidate-secret"), secret)) {
    return answer(401, { code: "UNAUTHORIZED", message: "Wrong or missing secret." });
  }

  let body = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  if (!isBlogPing(body)) {
    return answer(400, { code: "VALIDATION_ERROR", message: "Expected { type: \"blog\" }." });
  }

  revalidateTag(BLOG_CACHE_TAG, { expire: 0 });
  return answer(200, { revalidated: true });
}
