import { getTranslations } from "next-intl/server";
import { BUSINESS } from "@/config/constants";
import { getPrerenderClock } from "@/lib/business/prerenderClock";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import styles from "./terms.module.css";

const TERMS_EMAIL = "ken.beauty1@hotmail.com";
const LICENSE_ITEMS = ["modify", "commercial", "decompile", "notations"];
const RESPONSIBILITY_ITEMS = ["confidentiality", "activities", "accurate", "laws"];

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "TermsPage" });
  return pageMetadata({
    locale,
    path: "/terms-of-use",
    meta: readMeta(t, { brand: BUSINESS.name }),
    twitter: false,
  });
}

export default async function TermsOfUse({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "TermsPage" });
  const brand = BUSINESS.name;
  const { dateLabel } = await getPrerenderClock();
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1>{t("heading")}</h1>
          <p className={styles.lastUpdated}>
            {t("lastUpdated", { date: dateLabel })}
          </p>
        </div>

        <section className={styles.section}>
          <h2>{t("acceptance.title")}</h2>
          <p>{t("acceptance.body")}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("license.title")}</h2>
          <p>{t("license.body", { brand })}</p>
          <ul>
            {LICENSE_ITEMS.map((key) => (
              <li key={key}>{t(`license.items.${key}`)}</li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2>{t("services.title")}</h2>
          <p>{t("services.body", { brand })}</p>
          <div className={styles.highlight}>
            <p>
              {t.rich("services.bookingPolicy", {
                strong: (chunks) => <strong>{chunks}</strong>,
              })}
            </p>
          </div>
        </section>

        <section className={styles.section}>
          <h2>{t("responsibilities.title")}</h2>
          <p>{t("responsibilities.lead")}</p>
          <ul>
            {RESPONSIBILITY_ITEMS.map((key) => (
              <li key={key}>{t(`responsibilities.items.${key}`)}</li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2>{t("liability.title")}</h2>
          <p>{t("liability.body", { brand })}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("modifications.title")}</h2>
          <p>{t("modifications.body", { brand })}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("contact.title")}</h2>
          <p>
            {t.rich("contact.body", {
              email: TERMS_EMAIL,
              mail: (chunks) => <a href={`mailto:${TERMS_EMAIL}`}>{chunks}</a>,
            })}
          </p>
        </section>
      </div>
    </div>
  );
}
