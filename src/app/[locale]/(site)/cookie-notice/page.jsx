import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { BUSINESS, CONTACT } from "@/config/constants";
import LeadLink from "@/components/leadLink/LeadLink";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import styles from "./cookie.module.css";

const TYPE_ITEMS = ["essential", "analytics", "functional", "marketing"];
const MANAGING_ITEMS = ["view", "blockSites", "blockAll", "deleteOnClose"];

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "CookieNoticePage" });
  return pageMetadata({
    locale,
    path: "/cookie-notice",
    meta: readMeta(t, { brand: BUSINESS.name }),
    twitter: false,
  });
}

const strong = (chunks) => <strong>{chunks}</strong>;
const code = (chunks) => <code>{chunks}</code>;

export default function CookieNotice() {
  const t = useTranslations("CookieNoticePage");
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1>{t("heading")}</h1>
          <p className={styles.lastUpdated}>{t("lastUpdated")}</p>
        </div>

        <section className={styles.section}>
          <h2>{t("what.title")}</h2>
          <p>{t("what.body")}</p>
          <div className={styles.highlight}>
            <p>{t("what.highlight")}</p>
          </div>
        </section>

        <section className={styles.section}>
          <h2>{t("how.title")}</h2>
          <p>{t("how.body", { brand: BUSINESS.name })}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("types.title")}</h2>
          <ul>
            {TYPE_ITEMS.map((key) => (
              <li key={key}>{t.rich(`types.items.${key}`, { strong })}</li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2>{t("assistant.title")}</h2>
          <p>{t.rich("assistant.body", { code })}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("ads.title")}</h2>
          <p>{t.rich("ads.body", { code })}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("managing.title")}</h2>
          <p>{t("managing.lead")}</p>
          <ul>
            {MANAGING_ITEMS.map((key) => (
              <li key={key}>{t(`managing.items.${key}`)}</li>
            ))}
          </ul>
          <div className={styles.highlight}>
            <p>{t.rich("managing.note", { strong })}</p>
          </div>
        </section>

        <section className={styles.section}>
          <h2>{t("thirdParty.title")}</h2>
          <p>{t("thirdParty.body")}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("contact.title")}</h2>
          <p>
            {t.rich("contact.body", {
              email: CONTACT.email,
              mail: (chunks) => (
                <LeadLink href={`mailto:${CONTACT.email}`}>{chunks}</LeadLink>
              ),
            })}
          </p>
        </section>
      </div>
    </div>
  );
}
