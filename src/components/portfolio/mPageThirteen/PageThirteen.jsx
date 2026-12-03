"use client";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import Image from "next/image";
import styles from "./PageThirteen.modern.module.css";

export default function PageThirteen() {
  const t = useTranslations("PageThirteen");
  return (
    <section className={styles.container}>
      <motion.div
        className={styles.imagePane}
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <Image
          src="/portfolio/vision.webp"
          alt={t("imageAlt")}
          width={300}
          height={300}
          className={styles.image}
        />
      </motion.div>

      <motion.div
        className={styles.textPane}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className={styles.textCard}>
          <p className={styles.paragraph}>
            {t("paragraph")}
          </p>
        </div>
      </motion.div>

      <motion.div
        id="OurVision"
        className={styles.titlePane}
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <span className={styles.number}>05</span>
        <span className={styles.titleTop}>{t("titleTop")}</span>
        <span className={styles.titleBottom}>{t("titleBottom")}</span>
      </motion.div>
    </section>
  );
}
