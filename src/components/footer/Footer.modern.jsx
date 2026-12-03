"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  Mail,
  Phone,
  Calendar,
  Home,
  Info,
  Image as ImageIcon,
  FileText,
  Shield,
  Cookie,
  Building2,
  MessageCircle,
  Coffee,
  CreditCard,
  Briefcase,
  Scissors,
  BookOpen,
} from "lucide-react";
import { Facebook, Instagram, Youtube } from "@/components/icons/BrandIcons";
import {
  SOCIAL_MEDIA,
  BUSINESS,
  BOOKING_URL,
  CARD_URL,
  CAREERS_PATH,
  APP_STORES,
} from "@/config/constants";
import { stores } from "@/data/stores";
import { branchKey } from "@/lib/leads/leadRecord";
import { recordOutbound } from "@/lib/leads/trackLead";
import { whenThirdParties } from "@/components/scheduleThirdParties";
import { useReveal } from "@/components/useReveal";
import styles from "./Footer.modern.module.css";

function AppStoreBadges() {
  const t = useTranslations("Footer");
  const [show, setShow] = useState(false);
  useEffect(() => whenThirdParties(() => setShow(true)), []);

  if (!show) {
    return (
      <div className={styles.appStoreLinks} aria-hidden="true">
        <span className={styles.badgeReserve} />
        <span className={`${styles.badgeReserve} ${styles.badgeReserveApple}`} />
      </div>
    );
  }

  return (
    <div className={styles.appStoreLinks}>
      <a
        href={APP_STORES.googlePlay}
        className={styles.appStoreButton}
        aria-label={t("googlePlay")}
      >
        <Image
          src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
          alt={t("googlePlayAlt")}
          width={180}
          height={53}
          className={styles.appStoreBadge}
          unoptimized
        />
      </a>
      <a
        href={APP_STORES.appleAppStore}
        className={styles.appStoreButton}
        aria-label={t("appStore")}
      >
        <Image
          src="https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us?size=250x83&releaseDate=1289433600"
          alt={t("appStoreAlt")}
          width={180}
          height={60}
          className={styles.appStoreBadge}
          unoptimized
        />
      </a>
    </div>
  );
}

const EMAIL = "info@ken-salon.com";

export default function FooterModern({ year }) {
  const t = useTranslations("Footer");
  const currentYear = year;
  const rootRef = useRef(null);
  useReveal(rootRef);

  const navigationLinks = [
    { title: t("links.home"), path: "/", icon: Home },
    { title: t("links.book"), path: BOOKING_URL, icon: Calendar, external: true },
    { title: t("links.about"), path: "/about", icon: Info },
    { title: t("links.contact"), path: "/contact", icon: Phone },
    { title: t("links.gallery"), path: "/gallery", icon: ImageIcon },
    { title: t("links.services"), path: "/services", icon: Scissors },
    { title: t("links.drinks"), path: "/drinks", icon: Coffee },
    { title: t("links.card"), path: CARD_URL, icon: CreditCard, external: true },
    { title: t("links.careers"), path: CAREERS_PATH, icon: Briefcase },
    { title: t("links.blog"), path: "/blog", icon: BookOpen },
  ];

  const legalLinks = [
    { title: t("legal.privacy"), path: "/privacy", icon: Shield },
    { title: t("legal.terms"), path: "/terms-of-use", icon: FileText },
    { title: t("legal.cookies"), path: "/cookie-notice", icon: Cookie },
    { title: t("legal.imprint"), path: "/imprint", icon: Building2 },
  ];

  return (
      <footer ref={rootRef} className={styles.footer}>
        <div className={styles.footerContainer}>
          {/* Top Section */}
          <div className={styles.footerTop}>
            {/* Company Info */}
            <div className={styles.footerSection} data-reveal="">
              <h2 className={styles.sectionTitle}>{BUSINESS.name}</h2>
              <p className={styles.sectionDescription}>
                {t("description")}
              </p>
              <div className={styles.contactInfo}>
                {stores.map((store) => (
                  <div key={store._id}>
                    <div className={styles.sectionSubtitle}>{store.name}</div>
                    <div className={styles.sectionDescription}>
                      {store.street}, {store.city}
                    </div>
                    {store.phone && (
                      <a
                        href={`tel:${store.phone.replace(/\s/g, "")}`}
                        className={styles.contactLink}
                        aria-label={t("callLandline", { branch: store.name, phone: store.phone })}
                        onClick={() =>
                          recordOutbound(`tel:${store.phone.replace(/\s/g, "")}`, {
                            branch: branchKey(store.name),
                            placement: "footer",
                          })
                        }
                      >
                        <Phone
                          size={18}
                          className={styles.contactLinkIcon}
                          aria-hidden="true"
                        />
                        <span>{t("landline", { phone: store.phone })}</span>
                      </a>
                    )}
                    {store.mobile && (
                      <a
                        href={`tel:${store.mobile.replace(/\s/g, "")}`}
                        className={styles.contactLink}
                        aria-label={t("callMobile", { branch: store.name, phone: store.mobile })}
                        onClick={() =>
                          recordOutbound(`tel:${store.mobile.replace(/\s/g, "")}`, {
                            branch: branchKey(store.name),
                            placement: "footer",
                          })
                        }
                      >
                        <Phone
                          size={18}
                          className={styles.contactLinkIcon}
                          aria-hidden="true"
                        />
                        <span>{t("mobile", { phone: store.mobile })}</span>
                      </a>
                    )}
                    {store.whatsapp && (
                      <a
                        href={`https://wa.me/${store.whatsapp.replace(/[\s+]/g, "")}?text=${encodeURIComponent(
                          t("whatsappMessage", { branch: store.name }),
                        )}`}
                        className={styles.contactLink}
                        aria-label={t("whatsappBranch", { branch: store.name })}
                        onClick={() =>
                          recordOutbound(
                            `https://wa.me/${store.whatsapp.replace(/[\s+]/g, "")}`,
                            {
                              branch: branchKey(store.name),
                              gtm: true,
                              gtmBranch: store.name,
                              placement: "footer",
                            },
                          )
                        }
                      >
                        <MessageCircle
                          size={18}
                          className={styles.contactLinkIcon}
                        />
                        <span>{t("whatsapp")}</span>
                      </a>
                    )}
                  </div>
                ))}
                <a
                  href={`mailto:${EMAIL}?subject=${encodeURIComponent(
                    t("emailSubject", { brand: BUSINESS.name }),
                  )}&body=${encodeURIComponent(t("emailBody"))}`}
                  className={styles.contactLink}
                  aria-label={t("emailUs", { email: EMAIL })}
                  onClick={() =>
                    recordOutbound(`mailto:${EMAIL}`, {
                      placement: "footer",
                    })
                  }
                >
                  <Mail
                    size={18}
                    className={styles.contactLinkIcon}
                    aria-hidden="true"
                  />
                  <span>{EMAIL}</span>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className={styles.footerSection} data-reveal="">
              <h3 className={styles.sectionSubtitle}>{t("quickLinks")}</h3>
              <ul className={styles.linkList}>
                {navigationLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <li key={link.title} className={styles.linkListItem}>
                      {link.external ? (
                        <a href={link.path} className={styles.footerLink}>
                          <Icon size={16} className={styles.footerLinkIcon} />
                          <span>{link.title}</span>
                        </a>
                      ) : (
                        <Link href={link.path} className={styles.footerLink}>
                          <Icon size={16} className={styles.footerLinkIcon} />
                          <span>{link.title}</span>
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Social Media */}
            <div className={styles.footerSection} data-reveal="">
              <h3 className={styles.sectionSubtitle}>{t("followUs")}</h3>
              <div className={styles.socialLinks}>
                <a
                  href={SOCIAL_MEDIA.instagram.beauty}
                  className={styles.socialLink}
                  aria-label={t("social.instagramBeauty")}
                >
                  <Instagram size={20} className={styles.socialLinkIcon} />
                  <span>{t("social.beauty")}</span>
                </a>
                <a
                  href={SOCIAL_MEDIA.instagram.barbershop}
                  className={styles.socialLink}
                  aria-label={t("social.instagramBarbershop")}
                >
                  <Instagram size={20} className={styles.socialLinkIcon} />
                  <span>{t("social.barbershop")}</span>
                </a>
                <a
                  href={SOCIAL_MEDIA.tiktok.beauty}
                  className={styles.socialLink}
                  aria-label={t("social.tiktokBeauty")}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className={styles.socialLinkIcon}
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  <span>TikTok</span>
                </a>
                <a
                  href={SOCIAL_MEDIA.youtube}
                  className={styles.socialLink}
                  aria-label={t("social.youtube")}
                >
                  <Youtube size={20} className={styles.socialLinkIcon} />
                  <span>YouTube</span>
                </a>
                <a
                  href={SOCIAL_MEDIA.facebook.beauty}
                  className={styles.socialLink}
                  aria-label={t("social.facebookBeauty")}
                >
                  <Facebook size={20} className={styles.socialLinkIcon} />
                  <span>{t("social.beauty")}</span>
                </a>
                <a
                  href={SOCIAL_MEDIA.facebook.barbershop}
                  className={styles.socialLink}
                  aria-label={t("social.facebookBarbershop")}
                >
                  <Facebook size={20} className={styles.socialLinkIcon} />
                  <span>{t("social.barbershop")}</span>
                </a>
              </div>
            </div>

            {/* Get Our App */}
            <div className={styles.footerSection} data-reveal="">
              <h3 className={styles.sectionSubtitle}>{t("getApp")}</h3>
              <p className={styles.appDescription}>
                {t("appDescription")}
              </p>
              <AppStoreBadges />
            </div>
          </div>

          {/* Bottom Section */}
          <div className={styles.footerBottom}>
            <div className={styles.footerBottomContent}>
              <p className={styles.copyright}>
                {t("copyright", { year: String(currentYear), brand: BUSINESS.name })}
              </p>
              <div className={styles.legalLinks}>
                {legalLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.title}
                      href={link.path}
                      className={styles.legalLink}
                    >
                      <Icon size={14} />
                      <span>{link.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </footer>
  );
}
