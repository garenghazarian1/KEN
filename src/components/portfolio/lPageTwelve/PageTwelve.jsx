"use client";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import LazyVideo from "@/components/portfolio/LazyVideo.modern";
import styles from "./PageTwelve.modern.module.css";

const paragraphs = ["p1", "p2", "p3", "p4"];

export default function PageTwelve() {
  const t = useTranslations("PageTwelve");
  return (
    <section className={styles.container}>
      <motion.header
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <h2 className={styles.name}>
          {t("nameFirst")}{" "}
          <span className={styles.nameAccent}>{t("nameLast")}</span>
        </h2>
      </motion.header>

      <div className={styles.content}>
        <motion.div
          className={styles.videoWrapper}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <LazyVideo name="description-01" className={styles.video} />
        </motion.div>

        <motion.div
          className={styles.textContent}
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {paragraphs.map((key) => (
            <p key={key} className={styles.paragraph}>
              {t(key)}
            </p>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
