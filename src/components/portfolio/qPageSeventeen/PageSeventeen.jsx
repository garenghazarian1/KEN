"use client";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import styles from "./PageSeventeen.modern.module.css";

const coreValues = [
  { num: "01", id: "professionalism" },
  { num: "02", id: "friendliness" },
  { num: "03", id: "creativity" },
  { num: "04", id: "cleanliness" },
  { num: "05", id: "excellence" },
  { num: "06", id: "improvement" },
  { num: "07", id: "satisfaction" },
];

export default function PageSeventeen() {
  const t = useTranslations("PageSeventeen");
  return (
    <section className={styles.container}>
      {coreValues.map((value, index) => (
        <motion.article
          key={value.num}
          className={styles.card}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: index * 0.08 }}
        >
          <span className={styles.number}>{value.num}</span>
          <div className={styles.accent} />
          <h3 className={styles.header}>{t(`values.${value.id}.title`)}</h3>
          <p className={styles.text}>{t(`values.${value.id}.text`)}</p>
        </motion.article>
      ))}
    </section>
  );
}
