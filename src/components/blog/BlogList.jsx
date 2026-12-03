import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PressLink from "@/components/mobileNav/PressLink";
import styles from "./BlogList.module.css";

export function BlogHeader() {
  const t = useTranslations("Blog.list");
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>
        <span className={styles.titleLine1}>{t("titleLine1")}</span>
        <span className={styles.titleLine2}>{t("titleLine2")}</span>
      </h1>
      <p className={styles.subtitle}>{t("subtitle")}</p>
    </header>
  );
}

function pageHref(page) {
  return page > 1 ? `/blog?page=${page}` : "/blog";
}

function Pager({ page, pages }) {
  const t = useTranslations("Blog.list");
  if (pages <= 1) return null;
  return (
    <nav className={styles.pager} aria-label={t("pager")}>
      {page > 1 ? (
        <PressLink className={styles.pageLink} href={pageHref(page - 1)} prefetch rel="prev">
          <ChevronLeft size={18} strokeWidth={1.75} className={styles.chevron} aria-hidden />
          {t("previous")}
        </PressLink>
      ) : null}
      <span className={styles.pageOf} aria-current="page">
        {t("pageOf", { page, pages })}
      </span>
      {page < pages ? (
        <PressLink className={styles.pageLink} href={pageHref(page + 1)} prefetch rel="next">
          {t("next")}
          <ChevronRight size={18} strokeWidth={1.75} className={styles.chevron} aria-hidden />
        </PressLink>
      ) : null}
    </nav>
  );
}

/**
 * `posts` are shaped list items: `{ slug, title, subtitle, excerpt, cover, dateLabel,
 * publishedAt, readingMinutes }`.
 */
export default function BlogList({ posts = [], page = 1, pages = 1, error = false }) {
  const t = useTranslations("Blog");
  return (
    <main className={styles.page}>
      <BlogHeader />

      {error ? (
        <p className={styles.status} role="alert">
          {t("list.loadError")}
        </p>
      ) : posts.length === 0 ? (
        <p className={styles.status}>{t("list.empty")}</p>
      ) : (
        <>
          <ul className={styles.list}>
            {posts.map((post) => (
              <li key={post.slug}>
                <PressLink className={styles.row} href={`/blog/${post.slug}`} prefetch>
                  <span className={styles.thumb}>
                    {post.cover ? (
                      <Image
                        src={post.cover.url}
                        alt=""
                        fill
                        sizes="(min-width: 48rem) 9rem, 100vw"
                      />
                    ) : null}
                  </span>
                  <span className={styles.copy}>
                    <span className={styles.postTitle}>{post.title}</span>
                    {post.subtitle ? <span className={styles.postSubtitle}>{post.subtitle}</span> : null}
                    {post.excerpt ? <span className={styles.excerpt}>{post.excerpt}</span> : null}
                    <span className={styles.meta}>
                      {post.dateLabel ? <time dateTime={post.publishedAt}>{post.dateLabel}</time> : null}
                      {post.readingMinutes > 0 ? (
                        <span>{t("post.readingTime", { minutes: post.readingMinutes })}</span>
                      ) : null}
                    </span>
                  </span>
                </PressLink>
              </li>
            ))}
          </ul>
          <Pager page={page} pages={pages} />
        </>
      )}
    </main>
  );
}
