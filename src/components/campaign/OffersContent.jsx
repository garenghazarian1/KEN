"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CONTACT } from "@/config/constants";
import { recordOutbound } from "@/lib/leads/trackLead";
import { formatCampaignPrice, tCampaign } from "@/lib/business/campaigns";
import styles from "./OffersContent.module.css";

export default function OffersContent({ campaign, expired = false }) {
  const t = useTranslations("OffersContent");
  const locale = useLocale();
  if (!campaign) {
    return (
      <div className={styles.page}>
        <header className={styles.emptyHeader}>
          <p className={styles.badge}>{t("badge")}</p>
          <h1 className={styles.emptyTitle}>{t("emptyTitle")}</h1>
          <Link href="/services" className={styles.bookBtn}>
            {t("discover")}
          </Link>
        </header>
      </div>
    );
  }

  const discount = campaign.discountPercent ?? 50;
  const theme = tCampaign(campaign.theme, locale);
  const weekly = campaign.weeklyOffer;
  const bookUrl = (pkgName) =>
    CONTACT.whatsapp.url(
      pkgName ? t("bookMessage", { package: pkgName }) : t("bookMessageAny")
    );

  return (
    <div className={styles.page}>
      <header className={styles.banner}>
        <p className={styles.badge}>
          {expired ? t("ended") : tCampaign(campaign.endsLabel, locale)}
        </p>
        <p className={styles.discountLine}>
          <span className={styles.discount}>{discount}%</span>
          <span className={styles.off}>{t("off")}</span>
        </p>
        <h1 className={styles.bannerTitle}>{theme}</h1>
      </header>

      <section className={styles.packages} aria-label={t("packages")}>
        {campaign.packages.map((pkg) => {
          const saving = pkg.originalPrice - pkg.promoPrice;
          const percent = Math.round((saving / pkg.originalPrice) * 100);
          const name = tCampaign(pkg.name, locale);

          return (
            <article key={pkg.id} className={styles.card}>
              <div className={styles.cardTop}>
                <h2 className={styles.cardTitle}>{name}</h2>
                <span className={styles.savePill}>-{percent}%</span>
              </div>

              <div className={styles.priceRow}>
                <span className={styles.promoPrice}>
                  {formatCampaignPrice(pkg.promoPrice, pkg.currency)}
                </span>
                <s className={styles.originalPrice}>
                  {formatCampaignPrice(pkg.originalPrice, pkg.currency)}
                </s>
                <span className={styles.saveText}>
                  {t("save", { amount: formatCampaignPrice(saving, pkg.currency) })}
                </span>
              </div>

              <ul className={styles.inclusions}>
                {pkg.inclusions.map((item, index) => (
                  <li key={`${pkg.id}-${index}`}>{tCampaign(item, locale)}</li>
                ))}
              </ul>

              <a
                href={bookUrl(name)}
                className={styles.bookBtn}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  recordOutbound(bookUrl(name), {
                    branch: "galleria",
                    gtm: true,
                    gtmBranch: "Galleria",
                    services: [{ id: pkg.id, name }],
                  })
                }
              >
                {t("bookPackage")}
              </a>
            </article>
          );
        })}
      </section>

      {weekly ? (
        <section className={styles.weekly} aria-label={t("weekly")}>
          <span className={styles.weeklyPercent}>
            -{weekly.discountPercent}%
          </span>
          <div className={styles.weeklyBody}>
            <h2 className={styles.weeklyTitle}>{tCampaign(weekly.title, locale)}</h2>
            <p className={styles.weeklyDesc}>{tCampaign(weekly.description, locale)}</p>
            <p className={styles.weeklyMeta}>
              {tCampaign(weekly.constraint, locale)} · {tCampaign(weekly.duration, locale)}
            </p>
          </div>
        </section>
      ) : null}

      <p className={styles.footNote}>{tCampaign(campaign.heroSubtitle, locale)}</p>

      <Link href="/services" className={styles.secondaryLink}>
        {t("discover")}
      </Link>
    </div>
  );
}
