import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import BlogList, { BlogHeader } from "@/components/blog/BlogList";
import styles from "@/components/blog/BlogList.module.css";
import { BUSINESS } from "@/config/constants";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import { toLocale } from "@/i18n/routing";
import { blogPageNumber, isBlogSlug } from "@/lib/blog/blogApi";
import { getBlogListCached } from "@/lib/blog/blogCache";
import { blogCover, formatBlogDate } from "@/lib/blog/blogContent";

/** No `searchParams` here: reading it in metadata blocks the static shell. */
export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "BlogPage" });
  return pageMetadata({
    locale,
    path: "/blog",
    meta: readMeta(t, { brand: BUSINESS.name }),
  });
}

function BlogFallback() {
  return (
    <main className={styles.page} aria-busy="true">
      <BlogHeader />
    </main>
  );
}

function listItem(post, locale) {
  return {
    slug: post.slug,
    title: post.title,
    subtitle: post.subtitle || "",
    excerpt: post.excerpt || "",
    cover: blogCover(post.coverImage),
    publishedAt: post.publishedAt,
    dateLabel: formatBlogDate(post.publishedAt, locale),
    readingMinutes: Number.isFinite(post.readingMinutes) ? post.readingMinutes : 0,
  };
}

async function BlogListData({ params, searchParams }) {
  const locale = toLocale((await params)?.locale);
  const page = blogPageNumber((await searchParams)?.page);
  if (!page) notFound();

  let data = null;
  try {
    data = await getBlogListCached(locale, page);
  } catch {
    return <BlogList error />;
  }

  const pages = Math.max(1, Math.ceil(data.total / data.limit));
  if (page > pages) notFound();
  return (
    <BlogList
      posts={data.posts.filter((post) => isBlogSlug(post?.slug)).map((post) => listItem(post, locale))}
      page={page}
      pages={pages}
    />
  );
}

export default function BlogPage(props) {
  return (
    <Suspense fallback={<BlogFallback />}>
      <BlogListData params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}
