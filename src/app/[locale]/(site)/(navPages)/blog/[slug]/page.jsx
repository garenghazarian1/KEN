import { Suspense } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import BlogPost from "@/components/blog/BlogPost";
import styles from "@/components/blog/BlogPost.module.css";
import JsonLd from "@/components/seo/JsonLd";
import ClientMessages from "@/i18n/ClientMessages";
import { localizedPath, pageMetadata } from "@/i18n/metadata";
import { OG_LOCALE, toLocale } from "@/i18n/routing";
import { isBlogSlug } from "@/lib/blog/blogApi";
import { getBlogPostCached } from "@/lib/blog/blogCache";
import {
  blogBlocks,
  blogCover,
  blogLocales,
  blogPostAlternates,
  blogPostJsonLd,
  blogPostPath,
  formatBlogDate,
  hasServiceCta,
  serviceNameById,
} from "@/lib/blog/blogContent";
import { getServiceSectionsCached } from "@/lib/business/serviceCatalog";

async function readParams(params) {
  const resolved = await params;
  return {
    locale: toLocale(resolved?.locale),
    slug: typeof resolved?.slug === "string" ? resolved.slug : "",
  };
}

/**
 * The post, or a redirect / 404. The proxy already answers a real 301 or 404
 * before the page starts; this covers a cache that is a minute behind.
 */
async function loadPost(locale, slug) {
  if (!isBlogSlug(slug)) notFound();
  const result = await getBlogPostCached(slug, locale);
  if (result.status === "moved") permanentRedirect(localizedPath(locale, blogPostPath(result.slug)));
  if (result.status !== "ok") notFound();
  return result.post;
}

function isNavigationError(err) {
  return typeof err?.digest === "string" && /NEXT_(NOT_FOUND|REDIRECT|HTTP_ERROR)/.test(err.digest);
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await readParams(params);
  let post = null;
  try {
    post = await loadPost(locale, slug);
  } catch (err) {
    if (isNavigationError(err)) throw err;
    const t = await getTranslations({ locale, namespace: "BlogPage" });
    return { title: t("meta.title") };
  }

  const cover = blogCover(post.coverImage);
  const base = pageMetadata({
    locale,
    path: blogPostPath(post.slug),
    meta: { title: post.seoTitle || post.title, description: post.seoDescription || post.excerpt },
    images: cover ? [{ url: cover.url, width: cover.width, height: cover.height, alt: cover.alt }] : undefined,
  });
  const locales = blogLocales(post.availableLocales);
  return {
    ...base,
    alternates: blogPostAlternates(locale, post.slug, post.availableLocales),
    openGraph: {
      ...base.openGraph,
      type: "article",
      alternateLocale: locales.filter((code) => code !== locale).map((code) => OG_LOCALE[code]),
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      ...(post.authorName ? { authors: [post.authorName] } : {}),
    },
  };
}

/** `{ [serviceId]: { id, name } }` for service buttons whose service still exists. */
async function servicesFor(blocks, locale) {
  if (!hasServiceCta(blocks)) return {};
  let sections = [];
  try {
    sections = await getServiceSectionsCached(locale);
  } catch {
    return {};
  }
  const map = {};
  for (const block of blocks) {
    if (block.type !== "cta" || typeof block.target !== "object") continue;
    const id = block.target.serviceId;
    const name = serviceNameById(sections, id);
    if (name) map[id] = { id, name };
  }
  return map;
}

async function BlogPostContent({ params }) {
  const { locale, slug } = await readParams(params);
  const t = await getTranslations({ locale, namespace: "Blog.post" });
  const tPage = await getTranslations({ locale, namespace: "BlogPage" });

  let post = null;
  try {
    post = await loadPost(locale, slug);
  } catch (err) {
    if (isNavigationError(err)) throw err;
    return (
      <main className={styles.page}>
        <p className={styles.loadError} role="alert">
          {t("loadError")}
        </p>
      </main>
    );
  }

  const blocks = blogBlocks(post.body);
  const serviceById = await servicesFor(blocks, locale);
  const [article, breadcrumb] = blogPostJsonLd({
    post,
    locale,
    homeLabel: t("home"),
    blogLabel: tPage("meta.title"),
  });

  return (
    <ClientMessages namespaces={["Blog"]}>
      <JsonLd data={article} />
      <JsonLd data={breadcrumb} />
      <BlogPost
        post={post}
        blocks={blocks}
        cover={blogCover(post.coverImage)}
        dateLabel={formatBlogDate(post.publishedAt, locale)}
        serviceById={serviceById}
      />
    </ClientMessages>
  );
}

function BlogPostFallback() {
  return <main className={styles.page} aria-busy="true" />;
}

/** Metadata reads the slug, so the page must say it is dynamic (same as careers). */
async function ConnectionMarker() {
  await connection();
  return null;
}

export default function BlogPostPage(props) {
  return (
    <>
      <Suspense fallback={null}>
        <ConnectionMarker />
      </Suspense>
      <Suspense fallback={<BlogPostFallback />}>
        <BlogPostContent params={props.params} />
      </Suspense>
    </>
  );
}
