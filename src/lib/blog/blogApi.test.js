import { afterEach, describe, expect, it, vi } from "vitest";
import { ADMIN_PUBLIC_BASE_URL, BUSINESS_SLUG } from "@/config/constants";
import {
  blogDetailPath,
  blogPageNumber,
  fetchBlogList,
  fetchBlogPost,
  fetchBlogSitemap,
  isBlogSlug,
} from "./blogApi";

function reply(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("blog paths", () => {
  it("accepts admin-style slugs only", () => {
    expect(isBlogSlug("how-to-book-2")).toBe(true);
    expect(isBlogSlug("_missing")).toBe(false);
    expect(isBlogSlug("Bad-Slug")).toBe(false);
    expect(isBlogSlug("-x")).toBe(false);
    expect(isBlogSlug("")).toBe(false);
  });

  it("reads the language and slug of a post path", () => {
    expect(blogDetailPath("/ar/blog/how-to-book")).toEqual({ locale: "ar", slug: "how-to-book" });
    expect(blogDetailPath("/en/blog")).toBeNull();
    expect(blogDetailPath("/blog/how-to-book")).toBeNull();
    expect(blogDetailPath("/en/blog/a/b")).toBeNull();
    expect(blogDetailPath("/en/blog/%E0%A4%A")).toBeNull();
  });

  it("reads ?page=", () => {
    expect(blogPageNumber(undefined)).toBe(1);
    expect(blogPageNumber("3")).toBe(3);
    expect(blogPageNumber(["2", "5"])).toBe(2);
    expect(blogPageNumber("0")).toBeNull();
    expect(blogPageNumber("1.5")).toBeNull();
    expect(blogPageNumber("abc")).toBeNull();
    expect(blogPageNumber("101")).toBeNull();
  });
});

describe("fetchBlogPost", () => {
  it("calls the admin with the business slug and language", async () => {
    const fetchMock = vi.fn().mockResolvedValue(reply(200, { slug: "a", title: "A" }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchBlogPost("a", "ar");

    expect(result).toEqual({ status: "ok", post: { slug: "a", title: "A" } });
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${ADMIN_PUBLIC_BASE_URL}/api/public/businesses/${BUSINESS_SLUG}/blog/a?locale=ar`,
    );
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ cache: "no-store", redirect: "manual" });
  });

  it("treats 404 as missing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply(404, { code: "POST_NOT_FOUND" })));
    expect(await fetchBlogPost("a", "en")).toEqual({ status: "missing" });
  });

  it("reads the new slug of a moved post", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(reply(301, { code: "POST_MOVED", slug: "new-slug" })),
    );
    expect(await fetchBlogPost("old-slug", "en")).toEqual({ status: "moved", slug: "new-slug" });
  });

  it("treats a moved answer without a valid new slug as missing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply(301, { slug: "Bad Slug" })));
    expect(await fetchBlogPost("a", "en")).toEqual({ status: "missing" });
  });

  it("throws on a server error, so the error is not cached", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(reply(500, { code: "INTERNAL_ERROR", message: "Down" })),
    );
    await expect(fetchBlogPost("a", "en")).rejects.toThrow("Down");
  });

  it("never calls the admin for a bad slug or language", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await fetchBlogPost("../x", "en")).toEqual({ status: "missing" });
    expect(await fetchBlogPost("a", "fr")).toEqual({ status: "missing" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("fetchBlogList", () => {
  it("asks for the page with the site page size", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(reply(200, { posts: [{ slug: "a" }], total: 13, page: 2, limit: 12 }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await fetchBlogList("en", 2)).toEqual({
      posts: [{ slug: "a" }],
      total: 13,
      page: 2,
      limit: 12,
    });
    expect(fetchMock.mock.calls[0][0]).toContain("/blog?locale=en&page=2&limit=12");
  });

  it("throws when the admin fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 404 })));
    await expect(fetchBlogList("en", 1)).rejects.toThrow("Could not load the blog.");
  });
});

describe("fetchBlogSitemap", () => {
  it("keeps valid slugs and known languages only", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        reply(200, {
          posts: [
            { slug: "a", locales: ["en", "fr"], updatedAt: "2026-12-05T10:00:00.000Z" },
            { slug: "Bad", locales: ["en"] },
            { slug: "b", locales: ["fr"] },
            { slug: "c", locales: ["ar"] },
          ],
        }),
      ),
    );
    expect(await fetchBlogSitemap()).toEqual([
      { slug: "a", locales: ["en"], updatedAt: "2026-12-05T10:00:00.000Z" },
      { slug: "c", locales: ["ar"], updatedAt: null },
    ]);
  });
});
