import { BASE_URL, BUSINESS, IMAGES } from "@/config/constants";
import { BLOG_POSTER_TRANSFORM, BLOG_VIDEO_TRANSFORM } from "@/config/blog";
import { localizedPath } from "@/i18n/metadata";
import { DEFAULT_LOCALE, isLocale, LOCALES } from "@/i18n/routing";
import { intlLocale } from "@/lib/business/careers";
import { cldTransform } from "@/utils/cloudinary";

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function textList(values) {
  return Array.isArray(values) ? values.map(text).filter(Boolean) : [];
}

function size(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : null;
}

const LOCALE_PREFIX_RE = new RegExp(`^/(?:${LOCALES.join("|")})(?=/|$)`);

/**
 * A paragraph link. `https://` stays as it is (outside link). A site path
 * such as `/booking` is returned without a language; the i18n `Link` adds
 * /en or /ar. Anything else (http:, //, javascript:) is dropped.
 * @returns {{ external: boolean, href: string } | null}
 */
export function blogLink(href) {
  const value = text(href);
  if (!value) return null;
  // A backslash can turn "/\host" into another site in browsers.
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    const path = value.replace(LOCALE_PREFIX_RE, "") || "/";
    return { external: false, href: path };
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? { external: true, href: url.toString() } : null;
  } catch {
    return null;
  }
}

/** `"booking"`, `"whatsapp"`, `{ serviceId }`, or null for anything else. */
export function ctaTarget(target) {
  if (target === "booking" || target === "whatsapp") return target;
  const serviceId = text(target?.serviceId);
  return serviceId ? { serviceId } : null;
}

/** Cloudinary video URL as a compressed MP4 plus a first-frame poster. Other hosts pass through. */
export function blogVideoSources(url) {
  const src = text(url);
  if (!src) return null;
  const isCloudinaryVideo = src.includes("res.cloudinary.com") && src.includes("/video/upload/");
  if (!isCloudinaryVideo) return { src, poster: null };
  const mp4 = cldTransform(src, BLOG_VIDEO_TRANSFORM).replace(/\.[a-z0-9]+(\?.*)?$/i, ".mp4$1");
  const poster = cldTransform(src, BLOG_POSTER_TRANSFORM).replace(/\.[a-z0-9]+(\?.*)?$/i, ".jpg$1");
  return { src: mp4, poster };
}

/** next/image only allows Cloudinary (next.config remotePatterns); any other host would crash the page. */
function isCloudinaryImage(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}

function image(value) {
  const url = text(value?.url);
  const width = size(value?.width);
  const height = size(value?.height);
  if (!isCloudinaryImage(url) || !width || !height) return null;
  return { url, width, height, alt: text(value?.alt) };
}

function span(value) {
  const spanText = typeof value?.text === "string" ? value.text : "";
  if (!spanText) return null;
  return {
    text: spanText,
    bold: value.bold === true,
    italic: value.italic === true,
    link: value.href ? blogLink(value.href) : null,
  };
}

/** One block from the API in the shape the page renders, or null to skip it. */
function block(value) {
  switch (value?.type) {
    case "heading": {
      const headingText = text(value.text);
      return headingText ? { type: "heading", level: value.level === 3 ? 3 : 2, text: headingText } : null;
    }
    case "paragraph": {
      const spans = Array.isArray(value.spans) ? value.spans.map(span).filter(Boolean) : [];
      return spans.length ? { type: "paragraph", spans } : null;
    }
    case "steps":
    case "bullets": {
      const items = textList(value.items);
      return items.length ? { type: value.type, items } : null;
    }
    case "image": {
      const picture = image(value);
      return picture ? { type: "image", ...picture, caption: text(value.caption) } : null;
    }
    case "video": {
      const sources = blogVideoSources(value.url);
      const width = size(value.width);
      const height = size(value.height);
      if (!sources || !width || !height) return null;
      return {
        type: "video",
        ...sources,
        width,
        height,
        title: text(value.title),
        caption: text(value.caption),
      };
    }
    case "callout": {
      const calloutText = text(value.text);
      if (!calloutText) return null;
      return { type: "callout", tone: value.tone === "note" ? "note" : "tip", text: calloutText };
    }
    case "cta": {
      const label = text(value.label);
      const target = ctaTarget(value.target);
      return label && target ? { type: "cta", label, target } : null;
    }
    default:
      // A block type the site does not know yet: skip it.
      return null;
  }
}

/** Body blocks the page can render. Unknown or broken blocks are left out. */
export function blogBlocks(body) {
  return Array.isArray(body) ? body.map(block).filter(Boolean) : [];
}

/** Cover image or null. */
export function blogCover(value) {
  return image(value);
}

/** Languages the post really has, in site order. */
export function blogLocales(availableLocales) {
  const list = Array.isArray(availableLocales) ? availableLocales : [];
  return LOCALES.filter((locale) => list.includes(locale));
}

export function formatBlogDate(iso, locale = DEFAULT_LOCALE) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(intlLocale(locale), {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function blogPostPath(slug) {
  return `/blog/${slug}`;
}

/** Full address of a post page in one language. */
export function blogPostUrl(locale, slug) {
  return `${BASE_URL}${localizedPath(locale, blogPostPath(slug))}`;
}

/**
 * Canonical and hreflang links. Only languages the post has are listed;
 * x-default is English when the post has English, else its first language.
 */
export function blogPostAlternates(locale, slug, availableLocales) {
  const locales = blogLocales(availableLocales);
  const own = locales.includes(locale) ? locales : [...locales, locale];
  const languages = Object.fromEntries(
    own.map((code) => [code, localizedPath(code, blogPostPath(slug))]),
  );
  const fallback = own.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : own[0];
  languages["x-default"] = localizedPath(fallback, blogPostPath(slug));
  return { canonical: localizedPath(locale, blogPostPath(slug)), languages };
}

/** The service's name from the services page catalog, or "" when it is gone. */
export function serviceNameById(sections, serviceId) {
  for (const section of Array.isArray(sections) ? sections : []) {
    const lists = [section.items ?? [], ...(section.groups ?? []).map((group) => group.items ?? [])];
    for (const items of lists) {
      const match = items.find((item) => item?.id === serviceId);
      if (match?.name) return match.name;
    }
  }
  return "";
}

/** True when a post has a button that books one service. */
export function hasServiceCta(blocks) {
  return blocks.some((item) => item.type === "cta" && typeof item.target === "object");
}

const ORGANIZATION = {
  "@type": "Organization",
  name: BUSINESS.name,
  url: BASE_URL,
  logo: { "@type": "ImageObject", url: IMAGES.logo },
};

/** BlogPosting + BreadcrumbList for one post page. */
export function blogPostJsonLd({ post, locale, homeLabel, blogLabel }) {
  const url = blogPostUrl(locale, post.slug);
  const author = text(post.authorName)
    ? { "@type": "Person", name: text(post.authorName) }
    : ORGANIZATION;
  const cover = blogCover(post.coverImage);
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: text(post.title),
      description: text(post.seoDescription) || text(post.excerpt),
      ...(cover ? { image: cover.url } : {}),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt || post.publishedAt,
      inLanguage: isLocale(locale) ? locale : DEFAULT_LOCALE,
      author,
      publisher: ORGANIZATION,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: homeLabel, item: `${BASE_URL}${localizedPath(locale, "/")}` },
        { "@type": "ListItem", position: 2, name: blogLabel, item: `${BASE_URL}${localizedPath(locale, "/blog")}` },
        { "@type": "ListItem", position: 3, name: text(post.title), item: url },
      ],
    },
  ];
}
