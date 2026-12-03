"use client";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import Image from "next/image";
import styles from "./PageTwentyFour.modern.module.css";

export default function PageTwentyFour() {
  const t = useTranslations("PageTwentyFour");
  return (
    <section className={styles.container}>
      <div className={styles.logoPane}>
        <Image
          src="/logo03.png"
          alt={t("logoAlt")}
          width={702}
          height={799}
          sizes="200px"
          className={styles.logo}
        />
      </div>
      <motion.div
        id="CommunityEngagement"
        className={styles.textPane}
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <span className={styles.number}>11</span>
        <span className={styles.titleTop}>{t("titleTop")}</span>
        <span className={styles.titleBottom}>{t("titleBottom")}</span>
      </motion.div>
    </section>
  );
}
