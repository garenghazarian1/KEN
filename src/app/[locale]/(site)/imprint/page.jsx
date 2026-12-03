import { getTranslations } from "next-intl/server";
import { BUSINESS, CONTACT } from "@/config/constants";
import { getPrerenderClock } from "@/lib/business/prerenderClock";
import { stores } from "@/data/stores";
import LeadLink from "@/components/leadLink/LeadLink";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import styles from "./imprint.module.css";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ImprintPage" });
  return pageMetadata({
    locale,
    path: "/imprint",
    meta: readMeta(t, { brand: BUSINESS.name }),
    twitter: false,
  });
}

export default async function Imprint({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ImprintPage" });
  const brand = BUSINESS.name;
  const primaryStore = stores && stores.length > 0 ? stores[0] : null;
  const { year } = await getPrerenderClock();
  const emailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    t("contact.emailSubject", { brand }),
  )}&body=${encodeURIComponent(t("contact.emailBody"))}`;

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1>{t("heading")}</h1>
          <p className={styles.lastUpdated}>{t("subtitle")}</p>
        </div>

        <section className={styles.section}>
          <h2>{t("company.title")}</h2>
          <div className={styles.infoBlock}>
            <p>
              <strong>{t("company.businessName")}</strong> {BUSINESS.name}
            </p>
            <p>
              <strong>{t("company.location")}</strong> {BUSINESS.location.city}, {BUSINESS.location.country}
            </p>
            <p>
              <strong>{t("company.countryCode")}</strong> {BUSINESS.location.countryCode}
            </p>
          </div>
        </section>

        <section className={styles.section}>
          <h2>{t("contact.title")}</h2>
          <div className={styles.infoBlock}>
            <p>
              <strong>{t("contact.phone")}</strong>{" "}
              <LeadLink
                href={`tel:${CONTACT.primaryPhone.replace(/\s/g, "")}`}
                branch="galleria"
              >
                {CONTACT.primaryPhone}
              </LeadLink>
            </p>
            <p>
              <strong>{t("contact.mobile")}</strong>{" "}
              <LeadLink
                href={`tel:${CONTACT.primaryMobile.replace(/\s/g, "")}`}
                branch="galleria"
              >
                {CONTACT.primaryMobile}
              </LeadLink>
            </p>
            <p>
              <strong>{t("contact.email")}</strong>{" "}
              <LeadLink href={emailHref}>{CONTACT.email}</LeadLink>
            </p>
          </div>
        </section>

        {primaryStore && (
          <section className={styles.section}>
            <h2>{t("address.title")}</h2>
            <div className={styles.infoBlock}>
              <p>
                <strong>{primaryStore.name}</strong>
              </p>
              <p>{primaryStore.street}</p>
              <p>
                {primaryStore.city}, {primaryStore.country}
              </p>
              <p>
                <strong>{t("address.phone")}</strong> {primaryStore.phone}
              </p>
            </div>
          </section>
        )}

        <section className={styles.section}>
          <h2>{t("legal.title")}</h2>
          <p>{t("legal.body", { brand })}</p>
          <div className={styles.highlight}>
            <p>
              {t.rich("legal.copyright", {
                brand,
                year: String(year),
                strong: (chunks) => <strong>{chunks}</strong>,
              })}
            </p>
          </div>
        </section>

        <section className={styles.section}>
          <h2>{t("disclaimer.title")}</h2>
          <p>{t("disclaimer.general")}</p>
          <p>{t("disclaimer.reliance")}</p>
        </section>

        <section className={styles.section}>
          <h2>{t("law.title")}</h2>
          <p>{t("law.body")}</p>
        </section>
      </div>
    </div>
  );
}
