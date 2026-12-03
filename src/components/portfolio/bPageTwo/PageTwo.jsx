"use client";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import styles from "./PageTwo.modern.module.css";

const tocItems = [
  { id: "whoWeAre", num: "01" },
  { id: "OurLocations", num: "02" },
  { id: "SocialMedia", num: "03" },
  { id: "TheDesigner", num: "04" },
  { id: "OurVision", num: "05" },
  { id: "OurMission", num: "06" },
  { id: "OurPhilosophy", num: "07" },
  { id: "CoreValues", num: "08" },
  { id: "Services", num: "09" },
  { id: "Celebrities", num: "10" },
  { id: "CommunityEngagement", num: "11" },
  { id: "Press", num: "12" },
];

export default function PageTwo() {
  const t = useTranslations("PageTwo");
  const handleScroll = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      const offset = 200;
      const elementPosition = section.getBoundingClientRect().top;
      window.scrollBy({ top: elementPosition - offset, behavior: "smooth" });
    }
  };

  return (
    <section className={styles.container}>
      <motion.header
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className={styles.title}>
          {t("titleStart")}{" "}
          <span className={styles.titleAccent}>{t("titleAccent")}</span>
        </h2>
      </motion.header>

      <motion.div
        className={styles.grid}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        {tocItems.map((item, index) => (
          <motion.button
            key={item.id}
            className={styles.item}
            onClick={() => handleScroll(item.id)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className={styles.number}>{item.num}</span>
            <span className={styles.label}>{t(`items.${item.id}`)}</span>
          </motion.button>
        ))}
      </motion.div>
    </section>
  );
}
