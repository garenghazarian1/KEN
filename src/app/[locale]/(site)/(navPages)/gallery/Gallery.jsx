"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./Gallery.modern.module.css";

const galleryImages = [
  {
    id: 1,
    src: "/heroGridImage/hero001.webp",
    category: "hair",
    titleKey: "hairStyling",
  },
  {
    id: 2,
    src: "/heroGridImage/hero002.webp",
    category: "makeup",
    titleKey: "makeup",
  },
  {
    id: 3,
    src: "/heroGridImage/hero003.webp",
    category: "hair",
    titleKey: "color",
  },
  {
    id: 4,
    src: "/heroGridImage/hero004.webp",
    category: "nails",
    titleKey: "nailArt",
  },
  {
    id: 5,
    src: "/heroGridImage/hero007.webp",
    category: "barber",
    titleKey: "mensGrooming",
  },
  {
    id: 6,
    src: "/heroGridImage/hero008.webp",
    category: "facial",
    titleKey: "facial",
  },
  {
    id: 7,
    src: "/heroGridImage/hero009.webp",
    category: "hair",
    titleKey: "makeover",
  },
];

const categories = ["all", "hair", "makeup", "nails", "barber", "facial"];

export default function Gallery() {
  const t = useTranslations("Gallery");
  // Arrow keys follow the screen: on Arabic pages left is "next".
  const rtl = useLocale() === "ar";
  const titleOf = (image) => t(`images.${image.titleKey}`);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const dialogRef = useRef(null);

  const filteredImages =
    selectedCategory === "all"
      ? galleryImages
      : galleryImages.filter((img) => img.category === selectedCategory);

  const current = filteredImages[lightboxIndex];

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const imageCount = filteredImages.length;
  const navigateLightbox = useCallback(
    (direction) => {
      setLightboxIndex((prev) => {
        if (imageCount === 0) return 0;
        if (direction === "prev") return prev === 0 ? imageCount - 1 : prev - 1;
        return prev === imageCount - 1 ? 0 : prev + 1;
      });
    },
    [imageCount]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (lightboxOpen && !dialog.open) dialog.showModal();
    if (!lightboxOpen && dialog.open) dialog.close();
  }, [lightboxOpen]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigateLightbox(rtl ? "next" : "prev");
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        navigateLightbox(rtl ? "prev" : "next");
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxOpen, navigateLightbox, rtl]);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          <span className={styles.titleLine1}>{t("titleLine1")}</span>
          <span className={styles.titleLine2}>{t("titleLine2")}</span>
        </h1>
        <p className={styles.subtitle}>{t("subtitle")}</p>
      </header>

      <div className={styles.filters} role="group" aria-label={t("filter")}>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={styles.categoryBtn}
            aria-pressed={selectedCategory === category}
            onClick={() => setSelectedCategory(category)}
          >
            {t(`categories.${category}`)}
          </button>
        ))}
      </div>

      <section className={styles.gallerySection} aria-label={t("photos")}>
        <ul className={styles.galleryGrid}>
          {filteredImages.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                className={styles.galleryItem}
                onClick={() => openLightbox(index)}
              >
                <span className={styles.frame}>
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    className={styles.galleryImage}
                    sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
                  />
                </span>
                <span className={styles.caption}>{titleOf(image)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        aria-labelledby="gallery-lightbox-title"
        onClose={closeLightbox}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeLightbox();
        }}
      >
        {current ? (
          <>
            <button
              type="button"
              className={`${styles.lightboxControl} ${styles.lightboxClose}`}
              onClick={closeLightbox}
              aria-label={t("close")}
            >
              <X size={22} aria-hidden="true" />
            </button>

            <button
              type="button"
              className={`${styles.lightboxControl} ${styles.lightboxPrev}`}
              onClick={() => navigateLightbox("prev")}
              aria-label={t("previous")}
            >
              <ChevronLeft size={26} aria-hidden="true" />
            </button>

            <button
              type="button"
              className={`${styles.lightboxControl} ${styles.lightboxNext}`}
              onClick={() => navigateLightbox("next")}
              aria-label={t("next")}
            >
              <ChevronRight size={26} aria-hidden="true" />
            </button>

            <div className={styles.lightboxStage}>
              <div className={styles.lightboxFrame}>
                <Image
                  src={current.src}
                  alt={titleOf(current)}
                  fill
                  className={styles.lightboxImage}
                  sizes="90vw"
                  priority
                />
              </div>
              <h2 id="gallery-lightbox-title" className={styles.lightboxTitle}>
                {titleOf(current)}
              </h2>
              <p className={styles.lightboxCounter}>
                {t("counter", {
                  n: String(lightboxIndex + 1),
                  total: String(filteredImages.length),
                })}
              </p>
            </div>
          </>
        ) : null}
      </dialog>
    </main>
  );
}
