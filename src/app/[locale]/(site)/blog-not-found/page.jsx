import { getTranslations } from "next-intl/server";
import BlogNotFound from "@/components/blog/BlogNotFound";
import { toLocale } from "@/i18n/routing";

/**
 * The proxy rewrites a missing guide here with HTTP 404. It renders the blog 404
 * directly (no notFound() throw), so the page still has a static shell.
 */
export async function generateMetadata({ params }) {
  const locale = toLocale((await params)?.locale);
  const t = await getTranslations({ locale, namespace: "Blog.notFound" });
  return { title: t("title"), robots: { index: false, follow: true } };
}

export default function BlogNotFoundPage() {
  return <BlogNotFound />;
}
