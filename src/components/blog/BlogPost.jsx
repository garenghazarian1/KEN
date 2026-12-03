import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronLeft, Info, Lightbulb } from "lucide-react";
import { Link } from "@/i18n/navigation";
import BlogCta from "./BlogCta";
import styles from "./BlogPost.module.css";

const TEXT_SIZES = "(min-width: 48rem) 42rem, 100vw";

function Span({ span }) {
  let content = span.text;
  if (span.italic) content = <em>{content}</em>;
  if (span.bold) content = <strong>{content}</strong>;
  if (!span.link) return content;
  if (span.link.external) {
    return (
      <a className={styles.link} href={span.link.href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }
  return (
    <Link className={styles.link} href={span.link.href}>
      {content}
    </Link>
  );
}

function Callout({ tone, text }) {
  const t = useTranslations("Blog.post");
  const Icon = tone === "note" ? Info : Lightbulb;
  return (
    <aside className={`${styles.callout} ${tone === "note" ? styles.note : styles.tip}`}>
      <Icon size={20} strokeWidth={1.75} className={styles.calloutIcon} aria-hidden />
      <p className={styles.calloutText}>
        <strong className={styles.calloutLabel}>{t(tone)}</strong> {text}
      </p>
    </aside>
  );
}

function Block({ block, serviceById }) {
  switch (block.type) {
    case "heading":
      return block.level === 3 ? (
        <h3 className={styles.h3}>{block.text}</h3>
      ) : (
        <h2 className={styles.h2}>{block.text}</h2>
      );
    case "paragraph":
      return (
        <p className={styles.paragraph}>
          {block.spans.map((span, index) => (
            <Span key={index} span={span} />
          ))}
        </p>
      );
    case "steps":
    case "bullets": {
      const List = block.type === "steps" ? "ol" : "ul";
      return (
        <List className={styles.list}>
          {block.items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </List>
      );
    }
    case "image":
      return (
        <figure className={styles.figure}>
          <Image
            className={styles.media}
            src={block.url}
            alt={block.alt}
            width={block.width}
            height={block.height}
            sizes={TEXT_SIZES}
          />
          {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
        </figure>
      );
    case "video":
      return (
        <figure className={styles.figure}>
          <video
            className={styles.media}
            controls
            playsInline
            preload="none"
            poster={block.poster ?? undefined}
            width={block.width}
            height={block.height}
            aria-label={block.title || undefined}
          >
            <source src={block.src} type="video/mp4" />
          </video>
          {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
        </figure>
      );
    case "callout":
      return <Callout tone={block.tone} text={block.text} />;
    case "cta": {
      const service =
        typeof block.target === "object" ? serviceById[block.target.serviceId] ?? null : null;
      return (
        <div className={styles.ctaRow}>
          <BlogCta label={block.label} target={block.target} service={service} />
        </div>
      );
    }
    default:
      return null;
  }
}

/**
 * One guide. `post` is the API answer; `blocks`, `cover`, `dateLabel` are
 * already shaped by src/lib/blog/blogContent.js.
 */
export default function BlogPost({ post, blocks, cover, dateLabel, serviceById = {} }) {
  const t = useTranslations("Blog.post");
  const minutes = Number.isFinite(post.readingMinutes) ? post.readingMinutes : 0;
  const author = typeof post.authorName === "string" ? post.authorName.trim() : "";

  return (
    <main className={styles.page}>
      <Link className={styles.back} href="/blog">
        <ChevronLeft size={18} strokeWidth={1.75} className={styles.chevron} aria-hidden />
        {t("allPosts")}
      </Link>

      <article className={styles.article}>
        <header className={styles.header}>
          <h1 className={styles.title}>{post.title}</h1>
          {post.subtitle ? <p className={styles.subtitle}>{post.subtitle}</p> : null}
          <p className={styles.meta}>
            {dateLabel ? <time dateTime={post.publishedAt}>{dateLabel}</time> : null}
            {minutes > 0 ? <span>{t("readingTime", { minutes })}</span> : null}
            {author ? <span>{t("by", { name: author })}</span> : null}
          </p>
        </header>

        {cover ? (
          <Image
            className={styles.cover}
            src={cover.url}
            alt={cover.alt}
            width={cover.width}
            height={cover.height}
            sizes={TEXT_SIZES}
            fetchPriority="high"
            loading="eager"
          />
        ) : null}

        <div className={styles.body}>
          {blocks.map((block, index) => (
            <Block key={index} block={block} serviceById={serviceById} />
          ))}
        </div>
      </article>
    </main>
  );
}
