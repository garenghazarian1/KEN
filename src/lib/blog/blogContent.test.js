import { describe, expect, it } from "vitest";
import { BASE_URL } from "@/config/constants";
import {
  blogBlocks,
  blogLink,
  blogLocales,
  blogPostAlternates,
  blogPostJsonLd,
  blogVideoSources,
  ctaTarget,
  formatBlogDate,
  hasServiceCta,
  serviceNameById,
} from "./blogContent";

describe("blogLink", () => {
  it("keeps https links as outside links", () => {
    expect(blogLink("https://example.com/a?b=1")).toEqual({
      external: true,
      href: "https://example.com/a?b=1",
    });
  });

  it("keeps a site path without the language (the i18n Link adds it)", () => {
    expect(blogLink("/booking")).toEqual({ external: false, href: "/booking" });
    expect(blogLink("/services/how-to-book")).toEqual({
      external: false,
      href: "/services/how-to-book",
    });
  });

  it("drops a language the admin typed by mistake", () => {
    expect(blogLink("/en/offers")).toEqual({ external: false, href: "/offers" });
    expect(blogLink("/ar")).toEqual({ external: false, href: "/" });
    expect(blogLink("/english-tips")).toEqual({ external: false, href: "/english-tips" });
  });

  it("refuses http, protocol-relative and script links", () => {
    expect(blogLink("http://example.com")).toBeNull();
    expect(blogLink("//evil.com")).toBeNull();
    expect(blogLink("/\\evil.com")).toBeNull();
    expect(blogLink("javascript:alert(1)")).toBeNull();
    expect(blogLink("")).toBeNull();
    expect(blogLink(undefined)).toBeNull();
  });
});

describe("ctaTarget", () => {
  it("accepts booking, whatsapp and a service id", () => {
    expect(ctaTarget("booking")).toBe("booking");
    expect(ctaTarget("whatsapp")).toBe("whatsapp");
    expect(ctaTarget({ serviceId: " abc " })).toEqual({ serviceId: "abc" });
  });

  it("refuses anything else", () => {
    expect(ctaTarget("phone")).toBeNull();
    expect(ctaTarget({ serviceId: "" })).toBeNull();
    expect(ctaTarget(null)).toBeNull();
  });
});

describe("blogVideoSources", () => {
  const url = "https://res.cloudinary.com/demo/video/upload/v17/blog/clip.mov";

  it("serves a compressed mp4 and a first-frame poster for Cloudinary videos", () => {
    expect(blogVideoSources(url)).toEqual({
      src: "https://res.cloudinary.com/demo/video/upload/q_auto,vc_auto,w_1280,c_limit/v17/blog/clip.mp4",
      poster: "https://res.cloudinary.com/demo/video/upload/so_0,q_auto,w_1280,c_limit/v17/blog/clip.jpg",
    });
  });

  it("passes other hosts through without a poster", () => {
    expect(blogVideoSources("https://cdn.example.com/a.mp4")).toEqual({
      src: "https://cdn.example.com/a.mp4",
      poster: null,
    });
    expect(blogVideoSources("")).toBeNull();
  });
});

describe("blogBlocks", () => {
  it("shapes every known block", () => {
    const blocks = blogBlocks([
      { type: "heading", level: 3, text: " Steps " },
      {
        type: "paragraph",
        spans: [
          { text: "Open " },
          { text: "WhatsApp", bold: true },
          { text: "book", href: "/booking", italic: true },
        ],
      },
      { type: "steps", items: ["One", " ", "Two"] },
      { type: "bullets", items: ["A"] },
      { type: "image", url: "https://res.cloudinary.com/x.jpg", width: 800, height: 600, alt: "Desk" },
      {
        type: "video",
        url: "https://res.cloudinary.com/demo/video/upload/v1/a.mp4",
        width: 1280,
        height: 720,
        title: "How it works",
      },
      { type: "callout", tone: "note", text: "Bring your card." },
      { type: "cta", label: "Book", target: "booking" },
    ]);

    expect(blocks.map((block) => block.type)).toEqual([
      "heading",
      "paragraph",
      "steps",
      "bullets",
      "image",
      "video",
      "callout",
      "cta",
    ]);
    expect(blocks[0]).toEqual({ type: "heading", level: 3, text: "Steps" });
    expect(blocks[1].spans[2]).toEqual({
      text: "book",
      bold: false,
      italic: true,
      link: { external: false, href: "/booking" },
    });
    expect(blocks[2].items).toEqual(["One", "Two"]);
    expect(blocks[4]).toMatchObject({ alt: "Desk", caption: "" });
    expect(blocks[5]).toMatchObject({ title: "How it works", width: 1280, height: 720 });
    expect(blocks[6]).toEqual({ type: "callout", tone: "note", text: "Bring your card." });
  });

  it("skips unknown and broken blocks without crashing", () => {
    expect(
      blogBlocks([
        { type: "quiz", text: "?" },
        { type: "heading", text: "" },
        { type: "image", url: "https://res.cloudinary.com/x.jpg" },
        { type: "image", url: "https://other-host.com/x.jpg", width: 800, height: 600 },
        { type: "image", url: "http://res.cloudinary.com/x.jpg", width: 800, height: 600 },
        { type: "cta", label: "Call", target: "phone" },
        { type: "paragraph", spans: [{ text: "" }] },
        null,
      ]),
    ).toEqual([]);
    expect(blogBlocks(undefined)).toEqual([]);
  });

  it("drops a bad link but keeps its text", () => {
    const [paragraph] = blogBlocks([
      { type: "paragraph", spans: [{ text: "click", href: "javascript:alert(1)" }] },
    ]);
    expect(paragraph.spans[0]).toMatchObject({ text: "click", link: null });
  });
});

describe("blogLocales and blogPostAlternates", () => {
  it("lists only the languages the post has, in site order", () => {
    expect(blogLocales(["ar", "en", "fr"])).toEqual(["en", "ar"]);
    expect(blogLocales(null)).toEqual([]);
  });

  it("links both languages when the post has both", () => {
    expect(blogPostAlternates("ar", "guide", ["en", "ar"])).toEqual({
      canonical: "/ar/blog/guide",
      languages: { en: "/en/blog/guide", ar: "/ar/blog/guide", "x-default": "/en/blog/guide" },
    });
  });

  it("links only Arabic for an Arabic-only post", () => {
    expect(blogPostAlternates("ar", "guide", ["ar"])).toEqual({
      canonical: "/ar/blog/guide",
      languages: { ar: "/ar/blog/guide", "x-default": "/ar/blog/guide" },
    });
  });
});

describe("serviceNameById and hasServiceCta", () => {
  const sections = [
    { id: "s1", items: [{ id: "a", name: "Haircut" }], groups: [] },
    { id: "s2", groups: [{ id: "g", items: [{ id: "b", name: "Manicure" }] }] },
  ];

  it("finds a service in a section or a group", () => {
    expect(serviceNameById(sections, "a")).toBe("Haircut");
    expect(serviceNameById(sections, "b")).toBe("Manicure");
    expect(serviceNameById(sections, "gone")).toBe("");
    expect(serviceNameById(null, "a")).toBe("");
  });

  it("knows when a post books one service", () => {
    expect(hasServiceCta([{ type: "cta", target: { serviceId: "a" } }])).toBe(true);
    expect(hasServiceCta([{ type: "cta", target: "booking" }])).toBe(false);
  });
});

describe("formatBlogDate", () => {
  it("formats in the page language with Latin digits", () => {
    expect(formatBlogDate("2026-12-03T08:00:00.000Z", "en")).toBe("December 3, 2026");
    expect(formatBlogDate("2026-12-03T08:00:00.000Z", "ar")).toMatch(/3/);
    expect(formatBlogDate("not a date", "en")).toBe("");
    expect(formatBlogDate(null, "en")).toBe("");
  });
});

describe("blogPostJsonLd", () => {
  const post = {
    slug: "how-to-book",
    title: "How to book",
    excerpt: "Three steps.",
    seoDescription: "",
    publishedAt: "2026-12-03T08:00:00.000Z",
    updatedAt: "2026-12-05T10:00:00.000Z",
    authorName: "",
    coverImage: null,
  };

  it("builds BlogPosting and BreadcrumbList", () => {
    const [article, breadcrumb] = blogPostJsonLd({
      post,
      locale: "ar",
      homeLabel: "Home",
      blogLabel: "Guides",
    });
    expect(article).toMatchObject({
      "@type": "BlogPosting",
      headline: "How to book",
      description: "Three steps.",
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      inLanguage: "ar",
      mainEntityOfPage: { "@id": `${BASE_URL}/ar/blog/how-to-book` },
    });
    expect(article.image).toBeUndefined();
    expect(article.author["@type"]).toBe("Organization");
    expect(breadcrumb.itemListElement.map((item) => item.item)).toEqual([
      `${BASE_URL}/ar`,
      `${BASE_URL}/ar/blog`,
      `${BASE_URL}/ar/blog/how-to-book`,
    ]);
  });

  it("uses the author and cover when the post has them", () => {
    const [article] = blogPostJsonLd({
      post: {
        ...post,
        authorName: "Ken team",
        coverImage: { url: "https://res.cloudinary.com/c.jpg", width: 1600, height: 900, alt: "" },
      },
      locale: "en",
      homeLabel: "Home",
      blogLabel: "Guides",
    });
    expect(article.author).toEqual({ "@type": "Person", name: "Ken team" });
    expect(article.image).toBe("https://res.cloudinary.com/c.jpg");
  });
});
