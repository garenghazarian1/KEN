import { describe, expect, it } from "vitest";
import { isBlogPing, isRevalidateSecret } from "./blogRevalidate";
import { languageSwitchPath } from "./blogSwitch";

const SECRET = "a-test-secret-1234567890";

describe("isRevalidateSecret", () => {
  it("accepts the exact secret", () => {
    expect(isRevalidateSecret(SECRET, SECRET)).toBe(true);
  });

  it("refuses a wrong, missing or short secret", () => {
    expect(isRevalidateSecret("a-test-secret-1234567891", SECRET)).toBe(false);
    expect(isRevalidateSecret(`${SECRET}x`, SECRET)).toBe(false);
    expect(isRevalidateSecret(null, SECRET)).toBe(false);
    expect(isRevalidateSecret("", SECRET)).toBe(false);
    expect(isRevalidateSecret("short", "short")).toBe(false);
    expect(isRevalidateSecret(SECRET, undefined)).toBe(false);
  });
});

describe("isBlogPing", () => {
  it("accepts the admin blog body only", () => {
    expect(isBlogPing({ type: "blog", slug: "a", locales: ["en"] })).toBe(true);
    expect(isBlogPing({ type: "careers" })).toBe(false);
    expect(isBlogPing(null)).toBe(false);
    expect(isBlogPing("blog")).toBe(false);
  });
});

describe("languageSwitchPath", () => {
  it("keeps the guide when the other language exists", () => {
    expect(languageSwitchPath("/blog/how-to-book", true)).toBe("/blog/how-to-book");
  });

  it("opens the guide list when the other language is missing", () => {
    expect(languageSwitchPath("/blog/how-to-book", false)).toBe("/blog");
  });

  it("leaves every other page alone", () => {
    expect(languageSwitchPath("/blog", false)).toBe("/blog");
    expect(languageSwitchPath("/about", false)).toBe("/about");
    expect(languageSwitchPath("/careers/barber", false)).toBe("/careers/barber");
  });
});
