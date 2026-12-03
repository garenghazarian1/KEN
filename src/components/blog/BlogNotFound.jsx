import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import NotFoundView from "@/components/notFound/NotFoundView";
import notFoundStyles from "@/components/notFound/NotFound.module.css";

/** 404 for a guide that is gone or not written in this language. Links back to the list. */
export default function BlogNotFound() {
  const t = useTranslations("Blog.notFound");
  return (
    <NotFoundView
      copy={{ title: t("title"), description: t("description") }}
      homeLink={
        <Link href="/blog" className={notFoundStyles.linkButton}>
          {t("back")}
        </Link>
      }
    />
  );
}
