"use client";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import Image from "next/image";
import styles from "./PageTen.modern.module.css";

const profiles = [
  {
    href: "https://www.instagram.com/ken_barbershop.ad",
    image: "/portfolio/barberShop.webp",
    id: "barbershop",
    username: "ken_barbershop.ad",
  },
  {
    href: "https://www.instagram.com/ken_beauty_ad",
    image: "/portfolio/insta02.webp",
    id: "beauty",
    username: "ken_beauty_ad",
  },
  {
    href: "https://www.instagram.com/ken_ghazarian",
    image: "/portfolio/insta01.webp",
    id: "ghazarian",
    username: "ken_ghazarian",
  },
];

export default function PageTen() {
  const t = useTranslations("PageTen");
  return (
    <section className={styles.container}>
      <div className={styles.profiles}>
        {profiles.map((profile, index) => (
          <motion.div
            key={profile.username}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.15 }}
          >
            <a
              href={profile.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.profile}
              aria-label={t("followAria", { username: profile.username })}
            >
              <div className={styles.imageWrapper}>
                <Image
                  src={profile.image}
                  alt={t(`profiles.${profile.id}.alt`)}
                  width={220}
                  height={220}
                  className={styles.profileImage}
                />
              </div>
              <span className={styles.username}>@{profile.username}</span>
            </a>
          </motion.div>
        ))}
      </div>

      <motion.div
        className={styles.textContainer}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <div className={styles.textCard}>
          <p>{t("follow")}</p>
          <p>{t("community")}</p>
        </div>
      </motion.div>
    </section>
  );
}
