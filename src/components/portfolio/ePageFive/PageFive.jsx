"use client";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "motion/react";
import Image from "next/image";
import styles from "./PageFive.modern.module.css";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-flip";
import "swiper/css/pagination";
import { EffectFlip, Pagination } from "swiper/modules";

const sections = [
  {
    num: "01",
    images: ["/portfolio/portfolioA001.webp", "/portfolio/portfolioA002.webp", "/portfolio/portfolioA003.webp"],
    id: "oasis",
  },
  {
    num: "02",
    images: ["/portfolio/portfolioB001.webp", "/portfolio/portfolioB002.webp", "/portfolio/portfolioB003.webp"],
    id: "luxury",
  },
  {
    num: "03",
    images: ["/portfolio/portfolioC001.webp", "/portfolio/portfolioC002.webp", "/portfolio/portfolioC003.webp", "/portfolio/portfolioC004.webp"],
    id: "founder",
  },
  {
    num: "04",
    images: ["/portfolio/portfolioD001.webp", "/portfolio/portfolioD002.webp"],
    id: "locations",
  },
];

export default function PageFive() {
  const t = useTranslations("PageFive");
  const locale = useLocale();
  return (
    <div className={styles.container}>
      {sections.map((section, index) => (
        <section key={section.id} className={styles.section}>
          <motion.div
            className={styles.imagePane}
            initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className={styles.imageWrapper}>
              <Swiper
                key={locale}
                dir={locale === "ar" ? "rtl" : "ltr"}
                effect="flip"
                grabCursor={true}
                flipEffect={{ slideShadows: true }}
                pagination={{ clickable: true }}
                modules={[EffectFlip, Pagination]}
                className={styles.swiper}
              >
                {section.images.map((src, imgIndex) => (
                  <SwiperSlide key={imgIndex}>
                    <Image
                      src={src}
                      alt={t("imageAlt", { n: String(index + 1) })}
                      width={400}
                      height={400}
                      className={styles.image}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </motion.div>

          <motion.div
            className={styles.textPane}
            initial={{ opacity: 0, x: index % 2 === 0 ? 50 : -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          >
            <div className={styles.textCard}>
              <span className={styles.sectionNumber}>{section.num}</span>
              <p className={styles.text}>{t(`sections.${section.id}`)}</p>
            </div>
          </motion.div>
        </section>
      ))}
    </div>
  );
}
