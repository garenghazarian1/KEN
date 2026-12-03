import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  cacheLife: () => {},
  cacheTag: () => {},
}));

const blogPosts = vi.hoisted(() => ({ value: [] }));
vi.mock("@/lib/blog/blogCache", () => ({
  getBlogSitemapCached: async () => {
    if (blogPosts.value instanceof Error) throw blogPosts.value;
    return blogPosts.value;
  },
}));

import sitemap from "./sitemap";
import { BASE_URL } from "@/config/constants";

const PATHS = [
  "",
  "/services",
  "/services/how-to-book",
  "/offers",
  "/about",
  "/gallery",
  "/drinks",
  "/contact",
  "/careers",
  "/blog",
  "/privacy",
  "/imprint",
  "/terms-of-use",
  "/cookie-notice",
];

const EXPECTED_URLS = PATHS.flatMap((path) => [
  `${BASE_URL}/en${path}`,
  `${BASE_URL}/ar${path}`,
]);

beforeEach(() => {
  blogPosts.value = [];
});

describe("sitemap", () => {
  it("lists the 14 public pages in English and Arabic", async () => {
    const entries = await sitemap();

    expect(entries.map((entry) => entry.url)).toEqual(EXPECTED_URLS);

    for (const entry of entries) {
      expect(entry.url.startsWith(BASE_URL)).toBe(true);
      expect(entry.url.endsWith("/")).toBe(false);
      expect(entry.url).not.toMatch(/deleteAccount|test-/);
      expect(Number.isNaN(new Date(entry.lastModified).getTime())).toBe(false);
    }
  });

  it("links each page to both languages", async () => {
    const entries = await sitemap();
    const about = entries.find((entry) => entry.url === `${BASE_URL}/ar/about`);
    expect(about.alternates.languages).toEqual({
      en: `${BASE_URL}/en/about`,
      ar: `${BASE_URL}/ar/about`,
    });
  });

  it("adds each guide once per language it has", async () => {
    blogPosts.value = [
      { slug: "both", locales: ["en", "ar"], updatedAt: "2026-12-05T10:00:00.000Z" },
      { slug: "arabic-only", locales: ["ar"], updatedAt: null },
    ];
    const entries = await sitemap();
    const guides = entries.filter((entry) => /\/blog\/[^/]+$/.test(entry.url));

    expect(guides.map((entry) => entry.url)).toEqual([
      `${BASE_URL}/en/blog/both`,
      `${BASE_URL}/ar/blog/both`,
      `${BASE_URL}/ar/blog/arabic-only`,
    ]);
    expect(guides[0].lastModified).toBe("2026-12-05T10:00:00.000Z");
    expect(guides[2].alternates.languages).toEqual({ ar: `${BASE_URL}/ar/blog/arabic-only` });
    expect(Number.isNaN(new Date(guides[2].lastModified).getTime())).toBe(false);
  });

  it("still lists the pages when the blog API fails", async () => {
    blogPosts.value = new Error("down");
    const entries = await sitemap();
    expect(entries.map((entry) => entry.url)).toEqual(EXPECTED_URLS);
  });
});
