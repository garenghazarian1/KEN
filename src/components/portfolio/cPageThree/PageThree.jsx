"use client";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import LazyVideo from "@/components/portfolio/LazyVideo.modern";
import styles from "./PageThree.modern.module.css";

export default function PageThree() {
  const t = useTranslations("PageThree");
  return (
    <section className={styles.container}>
      <div className={styles.textPane}>
        <motion.p
          className={styles.line1}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {t("line1")}
        </motion.p>
        <motion.p
          className={styles.line2}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {t("line2")}
        </motion.p>
      </div>
      <div className={styles.videoPane}>
        <LazyVideo
          name="portfolio-intro"
          className={styles.video}
          wrapperClassName={styles.videoWrapperLazy}
        />
      </div>
    </section>
  );
}
