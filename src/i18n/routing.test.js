import { describe, expect, it } from "vitest";
import { isLocale, localeDir, routing, toLocale } from "./routing";
import { localeAlternates, localizedPath } from "./metadata";

describe("site locales", () => {
  it("keeps English as the main language with no browser detection", () => {
    expect(routing.locales).toEqual(["en", "ar"]);
    expect(routing.defaultLocale).toBe("en");
    expect(routing.localeDetection).toBe(false);
    expect(routing.localeCookie).toBe(false);
  });

  it("checks and falls back to English", () => {
    expect(isLocale("ar")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(toLocale("fr")).toBe("en");
    expect(toLocale(undefined)).toBe("en");
    expect(localeDir("ar")).toBe("rtl");
    expect(localeDir("en")).toBe("ltr");
  });

  it("builds locale paths and language alternates", () => {
    expect(localizedPath("en", "/")).toBe("/en");
    expect(localizedPath("ar", "/about")).toBe("/ar/about");
    expect(localeAlternates("ar", "/about")).toEqual({
      canonical: "/ar/about",
      languages: { en: "/en/about", ar: "/ar/about", "x-default": "/en/about" },
    });
  });
});
