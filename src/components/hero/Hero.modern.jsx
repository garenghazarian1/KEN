"use client";

import { useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import CampaignFilm from "@/components/campaign/CampaignFilm";
import CampaignPoster from "@/components/campaign/CampaignPoster";
import HeroPress from "@/components/hero/HeroPress";
import { heroSlides } from "@/components/hero/heroSlides";
import { useReveal } from "@/components/useReveal";
import frameStyles from "./Hero.modern.module.css";
import belowStyles from "./HeroBelow.module.css";

const styles = { ...frameStyles, ...belowStyles };

function GalleryStack() {
  const t = useTranslations("Hero.slides");
  return (
    <div className={styles.galleryStack}>
      {heroSlides.map((slide) => (
        <article key={slide.image} className={styles.galleryItem} data-reveal="">
          <div className={styles.itemMedia}>
            <Image
              src={slide.image}
              alt={t(`${slide.key}.title`)}
              className={styles.itemImage}
              fill
              sizes="(max-width: 800px) 100vw, 50vw"
              loading="lazy"
            />
          </div>
          <div className={styles.itemCopy}>
            <h3 className={styles.contentTitle}>{t(`${slide.key}.title`)}</h3>
            <p className={styles.contentSubtitle}>{t(`${slide.key}.subtitle`)}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function HeroModern({ campaign = null }) {
  const t = useTranslations("Hero");
  const rootRef = useRef(null);
  useReveal(rootRef);

  return (
    <div ref={rootRef}>
      {campaign?.media ? (
        <CampaignFilm campaign={campaign} />
      ) : campaign && !campaign.packages?.length ? (
        <CampaignPoster campaign={campaign} />
      ) : null}

      <section className={styles.gallerySection}>
        <div className={styles.sectionHeader} data-reveal="up">
          <h2 className={styles.sectionTitle}>
            <span className={styles.titleMain}>{t("ourWorkMain")}</span>{" "}
            <span className={styles.titleAccent}>{t("ourWorkAccent")}</span>
          </h2>
          <p className={styles.sectionSubtitle}>{t("ourWorkSubtitle")}</p>
        </div>

        <GalleryStack />

        <div className={styles.welcome} data-reveal="">
          <div className={styles.welcomeCopy}>
            <h2 className={styles.cardTitle}>{t("welcomeTitle")}</h2>
            <div className={styles.cardText}>
              <p>{t("welcomeText1")}</p>
              <p>{t("welcomeText2")}</p>
            </div>
          </div>
          <div className={styles.welcomeCta}>
            <HeroPress
              className={styles.welcomeLink}
              href="/services"
              label={t("exploreLabel")}
            >
              {t("explore")}
            </HeroPress>
          </div>
        </div>
      </section>
    </div>
  );
}
