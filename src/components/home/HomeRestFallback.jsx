import { useTranslations } from "next-intl";
import { heroSlides } from "@/components/hero/heroSlides";
import heroStyles from "@/components/hero/HeroBelow.module.css";
import filmStyles from "@/components/campaign/CampaignFilm.module.css";

export default function HomeRestFallback({ campaign }) {
  const t = useTranslations("Hero");
  return (
    <>
      {campaign?.media ? (
        <section className={filmStyles.band} aria-hidden="true">
          <div className={filmStyles.stage} />
        </section>
      ) : null}
      <section className={heroStyles.gallerySection} aria-hidden="true">
        <div className={heroStyles.sectionHeader}>
          <h2 className={heroStyles.sectionTitle}>
            <span className={heroStyles.titleMain}>{t("ourWorkMain")}</span>{" "}
            <span className={heroStyles.titleAccent}>{t("ourWorkAccent")}</span>
          </h2>
          <p className={heroStyles.sectionSubtitle}>{t("ourWorkSubtitle")}</p>
        </div>
        <div className={heroStyles.galleryStack}>
          {heroSlides.map((slide) => (
            <article key={slide.image} className={heroStyles.galleryItem}>
              <div className={heroStyles.itemMedia} />
              <div className={heroStyles.itemCopy}>
                <h3 className={heroStyles.contentTitle}>
                  {t(`slides.${slide.key}.title`)}
                </h3>
                <p className={heroStyles.contentSubtitle}>
                  {t(`slides.${slide.key}.subtitle`)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
