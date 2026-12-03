import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  cacheLife: () => {},
  cacheTag: () => {},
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
  "/privacy",
  "/imprint",
  "/terms-of-use",
  "/cookie-notice",
];

const EXPECTED_URLS = PATHS.flatMap((path) => [
  `${BASE_URL}/en${path}`,
  `${BASE_URL}/ar${path}`,
]);

describe("sitemap", () => {
  it("lists the 13 public pages in English and Arabic", async () => {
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
});
