"use client";
import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "motion/react";
import LazyVideo from "@/components/portfolio/LazyVideo.modern";
import styles from "./PageNineteen.modern.module.css";

const services = [
  { num: "01", id: "hairStyling" },
  { num: "02", id: "hairColoring" },
  { num: "03", id: "hairTreatments" },
  { num: "04", id: "hairExtensions" },
  { num: "05", id: "bridal" },
  { num: "06", id: "curling" },
  { num: "07", id: "makeup" },
  { num: "08", id: "nails" },
  { num: "09", id: "solarium" },
  { num: "10", id: "eyebrows" },
  { num: "11", id: "facials" },
  { num: "12", id: "vipRoom" },
];

export default function PageNineteen() {
  const t = useTranslations("PageNineteen");
  const [currentAd, setCurrentAd] = useState(0);

  // Cycle through ads every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAd((prev) => (prev + 1) % services.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.page}>
      {/* Hero with Full Video */}
      <section className={styles.heroSection}>
        <LazyVideo
          name="description-04"
          className={styles.video}
          wrapperClassName={styles.videoFill}
        />
        
        {/* Cycling Ad Card */}
        <div className={styles.adContainer}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentAd}
              className={styles.adCard}
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -40, scale: 0.95 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <span className={styles.adNum}>{services[currentAd].num}</span>
              <h3 className={styles.adTitle}>{t(`services.${services[currentAd].id}.title`)}</h3>
              <p className={styles.adText}>{t(`services.${services[currentAd].id}.text`)}</p>
            </motion.div>
          </AnimatePresence>
          
          {/* Progress dots */}
          <div className={styles.adDots}>
            {services.map((_, index) => (
              <button
                key={index}
                className={`${styles.dot} ${index === currentAd ? styles.dotActive : ""}`}
                onClick={() => setCurrentAd(index)}
                aria-label={t("viewService", { n: String(index + 1) })}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Services List */}
      <section className={styles.listSection}>
        <motion.div
          className={styles.sectionTitle}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className={styles.titleText}>
            {t("titleStart")}{" "}
            <span className={styles.titleAccent}>{t("titleAccent")}</span>
          </h2>
        </motion.div>

        <div className={styles.servicesGrid}>
          {services.map((service, index) => (
            <motion.article
              key={service.num}
              className={styles.serviceCard}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <span className={styles.serviceNum}>{service.num}</span>
              <h3 className={styles.serviceHeader}>{t(`services.${service.id}.title`)}</h3>
              <p className={styles.serviceText}>{t(`services.${service.id}.text`)}</p>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}
