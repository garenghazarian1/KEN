import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import JsonLd from "@/components/seo/JsonLd";
import styles from "./privacy.module.css";
import { BASE_URL, BUSINESS, getFullUrl } from "@/config/constants";
import { pageMetadata, readMeta } from "@/i18n/metadata";

const PRIVACY_EMAIL = "garenghazarian1@gmail.com";

const COLLECT_ITEMS = ["personal", "booking", "technical", "outbound", "chat"];
const USE_ITEMS = [
  "appointments",
  "communicate",
  "assistant",
  "improve",
  "measure",
  "promo",
  "legal",
];
const SHARING_ITEMS = ["providers", "law", "consent"];
const RIGHTS_ITEMS = ["access", "correction", "deletion", "object", "withdraw"];

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PrivacyPage" });
  const metadata = pageMetadata({
    locale,
    path: "/privacy",
    meta: readMeta(t, { brand: BUSINESS.name }),
    twitter: true,
  });
  return { ...metadata, openGraph: { ...metadata.openGraph, type: "article" } };
}

const strong = (chunks) => <strong>{chunks}</strong>;

export default function PrivacyPage() {
  const t = useTranslations("PrivacyPage");
  const locale = useLocale();
  const brand = BUSINESS.name;

  const privacyJsonLd = {
    "@context": "https://schema.org",
    "@type": "PrivacyPolicy",
    name: t("jsonLdName", { brand }),
    url: getFullUrl(`/${locale}/privacy`),
    publisher: {
      "@type": "Organization",
      name: BUSINESS.name,
      url: BASE_URL,
    },
  };

  const mailHref = `mailto:${PRIVACY_EMAIL}?subject=${encodeURIComponent(
    t("contact.emailSubject"),
  )}&body=${encodeURIComponent(t("contact.emailBody"))}`;

  return (
    <main className={styles.container}>
      <JsonLd data={privacyJsonLd} />
      <div className={styles.content}>
        <div className={styles.header}>
          <h1>{t("heading")}</h1>
          <p className={styles.lastUpdated}>{t("lastUpdated")}</p>
        </div>

        <section className={styles.section}>
          <h2>{t("intro.title")}</h2>
          <p>
            {t.rich("intro.body", {
              brand,
              url: BASE_URL,
              site: (chunks) => <a href={BASE_URL}>{chunks}</a>,
            })}
          </p>
        </section>

        <section className={styles.section}>
          <h2>{t("collect.title")}</h2>
          <p>{t("collect.lead")}</p>
          <ul>
            {COLLECT_ITEMS.map((key) => (
              <li key={key}>{t.rich(`collect.items.${key}`, { strong })}</li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2>{t("use.title")}</h2>
          <p>{t("use.lead")}</p>
          <ul>
            {USE_ITEMS.map((key) => (
              <li key={key}>{t(`use.items.${key}`)}</li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2>{t("security.title")}</h2>
          <div className={styles.highlight}>
            <p>{t("security.body")}</p>
          </div>
        </section>

        <section className={styles.section}>
          <h2>{t("sharing.title")}</h2>
          <p>{t("sharing.lead")}</p>
          <ul>
            {SHARING_ITEMS.map((key) => (
              <li key={key}>{t(`sharing.items.${key}`)}</li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2>{t("retention.title")}</h2>
          <p>{t("retention.transcripts")}</p>
          <p>{t("retention.clicks")}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("rights.title")}</h2>
          <p>{t("rights.lead")}</p>
          <ul>
            {RIGHTS_ITEMS.map((key) => (
              <li key={key}>{t(`rights.items.${key}`)}</li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2>{t("children.title")}</h2>
          <p>{t("children.body")}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("contact.title")}</h2>
          <p>{t("contact.lead")}</p>
          <div className={styles.highlight}>
            <p>
              <strong>{t("contact.emailLabel")}</strong>{" "}
              <a href={mailHref}>{PRIVACY_EMAIL}</a>
            </p>
            <p>
              <strong>{t("contact.phoneLabel")}</strong> +971-50-304-3570
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
