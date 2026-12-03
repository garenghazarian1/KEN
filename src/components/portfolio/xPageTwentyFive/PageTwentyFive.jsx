"use client";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import LazyVideo from "@/components/portfolio/LazyVideo.modern";
import styles from "./PageTwentyFive.modern.module.css";

const engagementContent = ["intro", "education", "events"];

export default function PageTwentyFive() {
  const t = useTranslations("PageTwentyFive");
  return (
    <section className={styles.container}>
      <div className={styles.textSection}>
        {engagementContent.map((id, index) => (
          <motion.article
            key={id}
            className={styles.contentCard}
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <h3 className={styles.cardHeader}>{t(`items.${id}.title`)}</h3>
            <p className={styles.cardText}>{t(`items.${id}.text`)}</p>
          </motion.article>
        ))}
      </div>

      <motion.div
        className={styles.videoSection}
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className={styles.videoWrapper}>
          <LazyVideo name="community-engagement" className={styles.video} />
        </div>
      </motion.div>
    </section>
  );
}
