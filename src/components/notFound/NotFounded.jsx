import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import NotFoundView from "./NotFoundView";
import styles from "./NotFound.module.css";

export default function NotFounded() {
  const t = useTranslations("NotFound");
  return (
    <NotFoundView
      copy={{ title: t("title"), description: t("description") }}
      homeLink={
        <Link href="/" className={styles.linkButton}>
          {t("home")}
        </Link>
      }
    />
  );
}
