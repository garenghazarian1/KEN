"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "motion/react";
import {
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  Send,
  Briefcase,
  ArrowUpRight,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CAREERS_PATH } from "@/config/constants";
import { buildWhatsAppUrl } from "@/lib/adsAttribution";
import { getGoogleMapsUrl } from "@/data/stores";
import { branchKey } from "@/lib/leads/leadRecord";
import { recordOutbound } from "@/lib/leads/trackLead";
import styles from "./Contact.modern.module.css";

/** Message key for the branch's short name, or null. */
function branchLabelKey(name) {
  if (name.includes("Galleria")) return "galleria";
  if (name.includes("Rixos")) return "rixos";
  return null;
}

/** English short name for tracking (stays the same on every language). */
function trackingBranch(name) {
  if (name.includes("Galleria")) return "The Galleria";
  if (name.includes("Rixos")) return "Rixos Marina";
  return name;
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.06 * i, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function ContactContent({ stores, titleAs = "h1" }) {
  const t = useTranslations("ContactContent");
  const Title = titleAs;
  const branchLabel = (name) => {
    const key = branchLabelKey(name);
    return key ? t(key) : name;
  };
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      t("mailSubject", { name: formData.name || t("guest") })
    );
    const body = encodeURIComponent(
      t("mailBody", {
        name: formData.name,
        email: formData.email,
        message: formData.message,
      })
    );
    recordOutbound("mailto:info@ken-salon.com");
    window.location.href = `mailto:info@ken-salon.com?subject=${subject}&body=${body}`;
  };

  return (
    <main className={styles.page}>
      <div className={styles.atmosphere} aria-hidden="true" />

      <div className={styles.inner}>
        <motion.header
          className={styles.header}
          initial="hidden"
          animate="visible"
          custom={0}
          variants={fadeUp}
        >
          <p className={styles.eyebrow}>{t("eyebrow")}</p>
          <Title className={styles.title}>{t("title")}</Title>
          <p className={styles.subtitle}>{t("subtitle")}</p>
        </motion.header>

        <section className={styles.locations} aria-label={t("locations")}>
          {stores.map((store, index) => (
            <motion.article
              key={store._id}
              className={styles.location}
              initial="hidden"
              animate="visible"
              custom={index + 1}
              variants={fadeUp}
            >
              <div className={styles.locationMedia}>
                <Image
                  src={store.imageStore}
                  alt={store.name}
                  width={640}
                  height={200}
                  className={styles.locationImage}
                  sizes="(max-width: 700px) 100vw, 460px"
                  priority={index === 0}
                />
                <span className={styles.locationIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <div className={styles.locationInfo}>
                <h2 className={styles.locationName}>
                  {branchLabel(store.name)}
                </h2>
                <p className={styles.locationAddress}>
                  <MapPin size={14} aria-hidden="true" />
                  <span>
                    {store.street}, {store.city}
                  </span>
                </p>

                <div className={styles.primaryActions}>
                  <a
                    href={`tel:${store.phone.replace(/\s/g, "")}`}
                    className={styles.actionPrimary}
                    onClick={() =>
                      recordOutbound(`tel:${store.phone.replace(/\s/g, "")}`, {
                        branch: branchKey(store.name),
                      })
                    }
                  >
                    <Phone size={16} aria-hidden="true" />
                    <span>{store.phone}</span>
                  </a>
                  <a
                    href={`tel:${store.mobile.replace(/\s/g, "")}`}
                    className={styles.actionPrimary}
                    onClick={() =>
                      recordOutbound(`tel:${store.mobile.replace(/\s/g, "")}`, {
                        branch: branchKey(store.name),
                      })
                    }
                  >
                    <Phone size={16} aria-hidden="true" />
                    <span>{store.mobile}</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl({
                      number: store.whatsapp.replace(/[\s+]/g, ""),
                      message: t("whatsappMessage"),
                    })}
                    className={styles.actionWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => {
                      recordOutbound(event.currentTarget.href, {
                        branch: branchKey(store.name),
                        gtm: true,
                        gtmBranch: trackingBranch(store.name),
                      });
                    }}
                  >
                    <MessageCircle size={16} aria-hidden="true" />
                    <span>{t("whatsapp")}</span>
                  </a>
                </div>

                <div className={styles.secondaryActions}>
                  <a
                    href={`mailto:${store.email}`}
                    className={styles.actionLink}
                    onClick={() => recordOutbound(`mailto:${store.email}`)}
                  >
                    <Mail size={14} aria-hidden="true" />
                    <span>{store.email}</span>
                  </a>
                  <a
                    href={getGoogleMapsUrl(store)}
                    className={styles.actionLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      recordOutbound(getGoogleMapsUrl(store), {
                        branch: branchKey(store.name),
                      })
                    }
                  >
                    <MapPin size={14} aria-hidden="true" />
                    <span>{t("directions")}</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </section>

        <motion.section
          className={styles.formSection}
          aria-labelledby="contact-form-title"
          initial="hidden"
          animate="visible"
          custom={3}
          variants={fadeUp}
        >
          <div className={styles.formIntro}>
            <h2 id="contact-form-title" className={styles.formTitle}>
              {t("formTitle")}
            </h2>
            <p className={styles.formHint}>{t("formHint")}</p>
          </div>
          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <div className={styles.formRow}>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>{t("name")}</span>
                <input
                  type="text"
                  placeholder={t("namePlaceholder")}
                  value={formData.name}
                  onChange={handleChange("name")}
                  required
                  className={styles.input}
                />
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>{t("email")}</span>
                <input
                  type="email"
                  placeholder={t("emailPlaceholder")}
                  value={formData.email}
                  onChange={handleChange("email")}
                  required
                  className={styles.input}
                />
              </label>
            </div>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>{t("message")}</span>
              <textarea
                placeholder={t("messagePlaceholder")}
                value={formData.message}
                onChange={handleChange("message")}
                required
                rows={3}
                className={styles.textarea}
              />
            </label>
            <button type="submit" className={styles.submitBtn}>
              <Send size={16} aria-hidden="true" />
              {t("send")}
            </button>
          </form>
        </motion.section>

        <motion.section
          className={styles.careersCta}
          aria-label={t("careers")}
          initial="hidden"
          animate="visible"
          custom={4}
          variants={fadeUp}
        >
          <div className={styles.careersText}>
            <h2 className={styles.careersTitle}>{t("careersTitle")}</h2>
            <p className={styles.careersDescription}>{t("careersText")}</p>
          </div>
          <Link
            href={CAREERS_PATH}
            className={styles.careersBtn}
            aria-label={t("careersAria")}
          >
            <Briefcase size={16} aria-hidden />
            <span>{t("careersButton")}</span>
          </Link>
        </motion.section>
      </div>
    </main>
  );
}
