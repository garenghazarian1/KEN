"use client";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import Image from "next/image";
import styles from "./PageSix.modern.module.css";

const sections = [
  {
    image: "/portfolio/portfolioE001.webp",
    id: "ritual",
  },
  {
    image: "/portfolio/portfolioE003.webp",
    id: "celebration",
  },
];

export default function PageSix() {
  const t = useTranslations("PageSix");
  return (
    <div className={styles.container}>
      {sections.map((section, index) => (
        <section key={section.id} className={styles.section}>
          <motion.div
            className={styles.imagePane}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <div className={styles.imageWrapper}>
              <Image
                src={section.image}
                alt={t("imageAlt", { n: String(index + 1) })}
                width={500}
                height={500}
                className={styles.image}
              />
            </div>
          </motion.div>

          <motion.div
            className={styles.textPane}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className={styles.textCard}>
              <span className={styles.quoteIcon}>&ldquo;</span>
              <p className={styles.text}>{t(`sections.${section.id}`)}</p>
            </div>
          </motion.div>
        </section>
      ))}
    </div>
  );
}
