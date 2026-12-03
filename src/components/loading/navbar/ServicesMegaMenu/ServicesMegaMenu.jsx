"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import PressLink from "@/components/mobileNav/PressLink";
import pressStyles from "@/components/mobileNav/pressFeedback.module.css";
import { usePressFeedback } from "@/components/mobileNav/usePressFeedback";
import Image from "next/image";
import { ChevronDown, Scissors, X } from "lucide-react";
import { getCategoryImage } from "@/data/serviceImages";
import { cldTransform } from "@/utils/cloudinary";
import { buildServicesCategoryPath } from "@/utils/serviceCategoryUrl";
import { DropPanel, dropChevronClass } from "@/components/dropPanel/DropPanel";
import FitName from "@/components/fitName/FitName";
import styles from "./ServicesMegaMenu.module.css";
import { onServicesOpen, takeServicesOpen } from "./servicesMenuOpen";

const PREVIEW_TRANSFORM = "f_auto,q_auto,w_960,h_960,c_fill,g_auto";
const DESKTOP_SERVICE_LIMIT = 4;
const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";
const ARABIC_TEXT = /[\u0600-\u06FF]/;

function hasArabic(text) {
  return ARABIC_TEXT.test(text ?? "");
}

/**
 * Category or subcategory image only. Missing art stays a token panel.
 * @param {{ title?: string, name?: string, imageUrl?: string | null } | null | undefined} node
 * @param {string} [fallbackTitle]
 */
function resolvePreview(node, fallbackTitle) {
  const title = node?.title ?? node?.name ?? fallbackTitle ?? "";
  const remote = node?.imageUrl
    ? cldTransform(node.imageUrl, PREVIEW_TRANSFORM)
    : null;
  if (remote) return { src: remote, alt: "", title };

  const staticMatch =
    getCategoryImage(title) ??
    (fallbackTitle ? getCategoryImage(fallbackTitle) : null);
  if (staticMatch) {
    return { src: staticMatch.src, alt: "", title };
  }

  return { src: null, alt: "", title };
}

/** Subcategory columns, plus parent-only services under the category name. */
function desktopColumns(section) {
  const columns = (section.groups ?? [])
    .filter((group) => group.items?.length)
    .map((group) => ({
      id: group.id,
      title: group.title,
      items: group.items,
      imageUrl: group.imageUrl ?? null,
      groupId: group.id,
    }));

  if (section.items?.length) {
    columns.push({
      id: directGroupId(section.id),
      title: section.title,
      items: section.items,
      imageUrl: section.imageUrl ?? null,
      groupId: null,
    });
  }

  return columns;
}

function columnPreview(column, section) {
  const category = resolvePreview(section, section.title);
  const own = resolvePreview(
    { title: column.title, imageUrl: column.imageUrl },
    section.title,
  );
  return {
    src: own.src ?? category.src,
    alt: "",
    title: column.title,
  };
}

function servicePreview(item, column, section) {
  const remote = item.imageUrl
    ? cldTransform(item.imageUrl, PREVIEW_TRANSFORM)
    : null;
  const columnBase = columnPreview(column, section);
  return {
    src: remote ?? columnBase.src,
    alt: "",
    title: item.name,
  };
}

function directGroupId(sectionId) {
  return `${sectionId}__direct`;
}

function MobileLookbook({
  sections,
  activeCategoryId,
  openSubcategoryId,
  onSelectCategory,
  onToggleSubcategory,
  onNavigate,
}) {
  const activeSection =
    sections.find((section) => section.id === activeCategoryId) ??
    sections[0] ??
    null;
  const columns = activeSection ? desktopColumns(activeSection) : [];
  const activeColumn =
    columns.find((column) => column.id === openSubcategoryId) ?? null;
  const t = useTranslations("ServicesMegaMenu");

  if (!activeSection) {
    return <p className={styles.status}>{t("chooseCategory")}</p>;
  }

  return (
    <div className={styles.phoneSheet}>
      <ul className={styles.phoneCategories} aria-label={t("categories")}>
        <li className={styles.phoneCategoryItem}>
          <PressLink href="/services" className={styles.phoneCategory} onAction={onNavigate}>
            {t("allServices")}
          </PressLink>
        </li>
        {sections.map((section) => {
          const isActive = activeSection.id === section.id;
          return (
            <li key={section.id} className={styles.phoneCategoryItem}>
              <button
                type="button"
                className={`${styles.phoneCategory} ${pressStyles.press} ${
                  hasArabic(section.title) ? styles.megaQuietScript : ""
                }`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => onSelectCategory(section.id)}
              >
                {section.title}
              </button>
            </li>
          );
        })}
      </ul>

      <PressLink
        href={buildServicesCategoryPath(activeSection.id)}
        className={styles.phoneView}
        onAction={onNavigate}
      >
        {t("viewServices")}
      </PressLink>

      {columns.length ? (
        <ul className={styles.phoneGroups} aria-label={t("subcategories")}>
          {columns.map((column) => {
            const isOpen = activeColumn?.id === column.id;
            const href = buildServicesCategoryPath(
              activeSection.id,
              column.groupId ? [column.groupId] : [],
            );
            const shown = column.items.slice(0, DESKTOP_SERVICE_LIMIT);
            return (
              <li key={column.id}>
                <button
                  type="button"
                  className={`${styles.phoneGroup} ${pressStyles.press} ${
                    hasArabic(column.title) ? styles.megaQuietScript : ""
                  }`}
                  aria-expanded={isOpen}
                  onClick={() => onToggleSubcategory(column.id)}
                >
                  <span>{column.title}</span>
                  <ChevronDown
                    size={16}
                    className={`${dropChevronClass} ${styles.phoneChevron} ${
                      isOpen ? styles.phoneChevronOpen : ""
                    }`}
                    aria-hidden
                  />
                </button>
                <DropPanel open={isOpen}>
                  <ul className={styles.phoneServices} aria-label={column.title}>
                    {shown.map((item) => (
                      <li key={item.id}>
                        <PressLink
                          href={buildServicesCategoryPath(
                            activeSection.id,
                            column.groupId ? [column.groupId] : [],
                            item.id,
                          )}
                          className={styles.phoneService}
                          onAction={onNavigate}
                        >
                          <FitName>{item.name}</FitName>
                        </PressLink>
                      </li>
                    ))}
                    <li>
                      <PressLink
                        href={href}
                        className={styles.phoneViewAll}
                        onAction={onNavigate}
                      >
                        {t("viewAll")}
                      </PressLink>
                    </li>
                  </ul>
                </DropPanel>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.emptyNested}>{t("emptyGroup")}</p>
      )}
    </div>
  );
}

function DesktopMegaPanel({
  sections,
  activeCategoryId,
  onSelectCategory,
  onNavigate,
}) {
  const t = useTranslations("ServicesMegaMenu");
  const activeSection =
    sections.find((section) => section.id === activeCategoryId) ??
    sections[0] ??
    null;
  const columns = activeSection ? desktopColumns(activeSection) : [];
  const fallbackPreview = useMemo(
    () =>
      activeSection
        ? resolvePreview(activeSection, activeSection.title)
        : { src: null, alt: "", title: "" },
    [activeSection],
  );
  const [preview, setPreview] = useState(fallbackPreview);

  useEffect(() => {
    setPreview(fallbackPreview);
  }, [fallbackPreview]);

  const showColumn = (column) => {
    if (!activeSection) return;
    setPreview(columnPreview(column, activeSection));
  };

  const showService = (column, item) => {
    if (!activeSection) return;
    setPreview(servicePreview(item, column, activeSection));
  };

  return (
    <div className={styles.megaShell}>
      <ul className={styles.megaCategories} aria-label={t("categories")}>
        <li>
          <PressLink href="/services" className={styles.megaCategory} onAction={onNavigate}>
            {t("allServices")}
          </PressLink>
        </li>
        {sections.map((section) => {
          const isActive = activeSection?.id === section.id;
          return (
            <li key={section.id}>
              <button
                type="button"
                className={`${styles.megaCategory} ${pressStyles.press} ${
                  hasArabic(section.title) ? styles.megaQuietScript : ""
                }`}
                aria-current={isActive ? "true" : undefined}
                onMouseEnter={() => onSelectCategory(section.id)}
                onFocus={() => onSelectCategory(section.id)}
                onClick={() => onSelectCategory(section.id)}
              >
                {section.title}
              </button>
            </li>
          );
        })}
      </ul>

      {activeSection ? (
        <div className={styles.mega}>
          <div className={styles.megaMedia}>
            <div
              className={
                preview.src ? styles.megaFrame : styles.megaFrameFallback
              }
            >
              {preview.src ? (
                <>
                  <Image
                    key={preview.src}
                    src={preview.src}
                    alt={preview.alt}
                    fill
                    className={styles.megaImage}
                    sizes="(max-width: 1440px) 38vw, 520px"
                  />
                  <div className={styles.megaScrim} aria-hidden />
                </>
              ) : null}
              <div className={styles.megaCopy}>
                {preview.src ? null : (
                  <p
                    className={`${styles.megaMediaTitle} ${
                      hasArabic(preview.title) ? styles.megaQuietScript : ""
                    }`}
                  >
                    {preview.title}
                  </p>
                )}
                <PressLink
                  href={buildServicesCategoryPath(activeSection.id)}
                  className={styles.megaView}
                  onAction={onNavigate}
                >
                  {t("viewServices")}
                </PressLink>
              </div>
            </div>
          </div>

          {columns.length ? (
            <div className={styles.megaColumns}>
              {columns.map((column) => {
                const href = buildServicesCategoryPath(
                  activeSection.id,
                  column.groupId ? [column.groupId] : [],
                );
                const shown = column.items.slice(0, DESKTOP_SERVICE_LIMIT);
                return (
                  <div
                    key={column.id}
                    className={styles.megaColumn}
                    onPointerEnter={() => showColumn(column)}
                    onPointerLeave={() => setPreview(fallbackPreview)}
                    onBlurCapture={(event) => {
                      const next = event.relatedTarget;
                      if (next instanceof Node && event.currentTarget.contains(next)) {
                        return;
                      }
                      setPreview(fallbackPreview);
                    }}
                  >
                    <PressLink
                      href={href}
                      className={`${styles.megaColumnTitle} ${
                        hasArabic(column.title) ? styles.megaQuietScript : ""
                      }`}
                      onAction={onNavigate}
                      onFocus={() => showColumn(column)}
                    >
                      {column.title}
                    </PressLink>
                    <ul className={styles.megaServiceList} aria-label={column.title}>
                      {shown.map((item) => (
                        <li key={item.id}>
                          <PressLink
                            href={buildServicesCategoryPath(
                              activeSection.id,
                              column.groupId ? [column.groupId] : [],
                              item.id,
                            )}
                            className={styles.megaService}
                            onAction={onNavigate}
                            onPointerEnter={() => showService(column, item)}
                            onPointerLeave={(event) => {
                              const next = event.relatedTarget;
                              const columnEl = event.currentTarget.closest(
                                `.${styles.megaColumn}`,
                              );
                              if (!(next instanceof Node) || !columnEl?.contains(next)) {
                                return;
                              }
                              if (
                                next instanceof Element &&
                                next.closest(`.${styles.megaService}`)
                              ) {
                                return;
                              }
                              showColumn(column);
                            }}
                            onFocus={() => showService(column, item)}
                          >
                            <FitName>{item.name}</FitName>
                          </PressLink>
                        </li>
                      ))}
                    </ul>
                    <PressLink
                      href={href}
                      className={styles.megaViewAll}
                      onAction={onNavigate}
                    >
                      {t("viewAll")}
                    </PressLink>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className={styles.emptyNested}>{t("emptyGroup")}</p>
          )}
        </div>
      ) : (
        <p className={styles.status}>{t("chooseCategory")}</p>
      )}
    </div>
  );
}

const SKELETON_WIDTH = {
  wide: styles.skeletonWide,
  medium: styles.skeletonMedium,
  short: styles.skeletonShort,
  lineLong: styles.skeletonLineLong,
  lineMid: styles.skeletonLineMid,
  lineShort: styles.skeletonLineShort,
};

const DESKTOP_CATEGORY_BONES = [
  ["cat-a", "wide"],
  ["cat-b", "medium"],
  ["cat-c", "short"],
  ["cat-d", "wide"],
  ["cat-e", "medium"],
  ["cat-f", "short"],
];

const DESKTOP_PRICE_COLUMNS = [
  [
    "col-a",
    "wide",
    [
      ["a1", "lineLong"],
      ["a2", "lineMid"],
      ["a3", "lineShort"],
      ["a4", "lineMid"],
    ],
  ],
  [
    "col-b",
    "medium",
    [
      ["b1", "lineMid"],
      ["b2", "lineLong"],
      ["b3", "lineMid"],
      ["b4", "lineShort"],
    ],
  ],
];

const PHONE_CATEGORY_BONES = [
  ["phone-a", "wide"],
  ["phone-b", "medium"],
  ["phone-c", "short"],
  ["phone-d", "wide"],
  ["phone-e", "medium"],
];

const PHONE_ROW_BONES = [
  ["row-a", "lineLong"],
  ["row-b", "lineMid"],
  ["row-c", "wide"],
  ["row-d", "lineLong"],
  ["row-e", "medium"],
  ["row-f", "lineShort"],
];

function skeletonText(width) {
  return `${styles.skeletonBone} ${styles.skeletonText} ${SKELETON_WIDTH[width]}`;
}

function SkeletonPriceColumn({ title, lines }) {
  return (
    <div className={styles.skeletonColumn}>
      <span className={styles.skeletonLabelLine}>
        <span className={skeletonText(title)} />
      </span>
      <div className={styles.skeletonServiceList}>
        {lines.map(([id, width]) => (
          <span key={id} className={styles.skeletonServiceSlot}>
            <span className={`${styles.skeletonBone} ${styles.skeletonDot}`} />
            <span className={skeletonText(width)} />
          </span>
        ))}
      </div>
      <span className={styles.skeletonLabelLine}>
        <span className={skeletonText("short")} />
      </span>
    </div>
  );
}

function DesktopCatalogSkeleton() {
  return (
    <div className={styles.skeletonDesktop} aria-hidden="true">
      <div className={styles.skeletonCategories}>
        {DESKTOP_CATEGORY_BONES.map(([id, width]) => (
          <span key={id} className={styles.skeletonCategorySlot}>
            <span className={skeletonText(width)} />
          </span>
        ))}
      </div>
      <div className={styles.skeletonMega}>
        <div className={`${styles.skeletonBone} ${styles.skeletonMedia}`} />
        <div className={styles.skeletonColumns}>
          {DESKTOP_PRICE_COLUMNS.map(([id, title, lines]) => (
            <SkeletonPriceColumn key={id} title={title} lines={lines} />
          ))}
        </div>
      </div>
    </div>
  );
}

function PhoneCatalogSkeleton() {
  return (
    <div className={styles.skeletonPhone} aria-hidden="true">
      <div className={styles.skeletonPhoneCategories}>
        {PHONE_CATEGORY_BONES.map(([id, width]) => (
          <span key={id} className={styles.skeletonPhoneCategory}>
            <span className={skeletonText(width)} />
          </span>
        ))}
      </div>
      <div className={styles.skeletonPhoneView}>
        <span className={skeletonText("wide")} />
      </div>
      {PHONE_ROW_BONES.map(([id, width]) => (
        <span key={id} className={styles.skeletonPhoneRow}>
          <span className={skeletonText(width)} />
          <span className={`${styles.skeletonBone} ${styles.skeletonChevron}`} />
        </span>
      ))}
    </div>
  );
}

function CatalogSkeleton({ editorial }) {
  const t = useTranslations("ServicesMegaMenu");
  return (
    <div className={styles.skeletonStatus} role="status" aria-busy="true">
      <p className={styles.skeletonLabel}>{t("loading")}</p>
      {editorial ? <DesktopCatalogSkeleton /> : <PhoneCatalogSkeleton />}
    </div>
  );
}

function CatalogStatus({ loadState, isEmpty, editorial }) {
  const t = useTranslations("ServicesMegaMenu");
  if (loadState === "idle" || loadState === "loading") {
    return <CatalogSkeleton editorial={editorial} />;
  }
  if (loadState === "error") {
    return (
      <p className={styles.status} role="alert">
        {t("loadError")}
      </p>
    );
  }
  if (isEmpty) {
    return <p className={styles.status}>{t("empty")}</p>;
  }
  return null;
}

/**
 * Nested services viewer for the live top bar and desktop nav.
 * Portaled to document.body so backdrop-filter on the top bar cannot trap it.
 */
export default function ServicesMegaMenu({
  variant = "topbar",
  onNavigate,
  isActive = false,
}) {
  const t = useTranslations("ServicesMegaMenu");
  const locale = useLocale();
  const panelId = useId();
  const loadRef = useRef("idle");
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [sections, setSections] = useState([]);
  const [loadState, setLoadState] = useState("idle");
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [activeSubcategoryId, setActiveSubcategoryId] = useState(null);
  const [panelCoords, setPanelCoords] = useState(null);
  const [isWide, setIsWide] = useState(false);
  const { busy, press } = usePressFeedback();
  const { busy: closing, press: pressClose } = usePressFeedback();

  useLayoutEffect(() => {
    const media = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const apply = () => setIsWide(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  const useEditorial = variant === "desktop" || (variant !== "mobile" && isWide);
  const isDrawer = !useEditorial;
  const ready = loadState === "ready" && sections.length > 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  const resetTree = useCallback(() => {
    setActiveCategoryId(null);
    setActiveSubcategoryId(null);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    resetTree();
  }, [resetTree]);

  useLayoutEffect(() => {
    let shown = false;
    const frame = requestAnimationFrame(() => {
      shown = true;
    });
    return () => {
      cancelAnimationFrame(frame);
      // Strict Mode unmounts before paint. Close only after the menu has been shown.
      if (shown) setOpen(false);
    };
  }, []);

  const ensureCatalog = useCallback(async () => {
    if (loadRef.current === "ready" || loadRef.current === "loading") return;
    loadRef.current = "loading";
    setLoadState("loading");
    try {
      // Service names come from the admin API in the page language.
      const res = await fetch(`/api/services/catalog?locale=${locale}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load services.");
      }
      setSections(data.sections ?? []);
      loadRef.current = "ready";
      setLoadState("ready");
    } catch {
      setSections([]);
      loadRef.current = "error";
      setLoadState("error");
    }
  }, [locale]);

  const pathname = usePathname();
  const pathRef = useRef(pathname);
  useEffect(() => {
    if (pathRef.current === pathname) return;
    pathRef.current = pathname;
    setOpen(false);
    resetTree();
  }, [pathname, resetTree]);

  useEffect(() => {
    const openNow = () => {
      setOpen(true);
      void ensureCatalog();
    };
    if (takeServicesOpen()) openNow();
    return onServicesOpen(openNow);
  }, [ensureCatalog]);

  const toggle = useCallback(() => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        void ensureCatalog();
      } else {
        resetTree();
      }
      return next;
    });
  }, [ensureCatalog, resetTree]);

  const selectCategory = useCallback((categoryId) => {
    setActiveCategoryId(categoryId);
  }, []);

  const toggleSubcategory = useCallback((groupId) => {
    setActiveSubcategoryId((prev) => (prev === groupId ? null : groupId));
  }, []);

  useEffect(() => {
    if (!activeCategoryId || useEditorial) {
      setActiveSubcategoryId(null);
      return;
    }
    const section = sections.find((item) => item.id === activeCategoryId);
    const firstColumn = section ? desktopColumns(section)[0] : null;
    setActiveSubcategoryId(firstColumn?.id ?? null);
  }, [activeCategoryId, useEditorial, sections]);

  // The first frame settles phone vs desktop. Close only when that choice changes later.
  const modeSettled = useRef(false);
  useEffect(() => {
    if (!modeSettled.current) {
      const frame = requestAnimationFrame(() => {
        modeSettled.current = true;
      });
      return () => cancelAnimationFrame(frame);
    }
    setOpen(false);
    resetTree();
  }, [useEditorial, resetTree]);

  useEffect(() => {
    if (!open || !sections.length) return;
    if (!activeCategoryId) {
      setActiveCategoryId(sections[0].id);
    }
  }, [open, sections, activeCategoryId]);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      // Focus inside the desktop panel would be lost when it closes: give it back to the trigger.
      if (panelRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
      close();
    };

    document.addEventListener("keydown", onKeyDown);

    const prevOverflow = document.body.style.overflow;
    if (isDrawer) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close, isDrawer]);

  useEffect(() => {
    if (!open || !useEditorial) return undefined;

    const onPointerDown = (event) => {
      if (triggerRef.current?.contains(event.target)) return;
      if (panelRef.current?.contains(event.target)) return;
      close();
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, useEditorial, close]);

  useEffect(() => {
    if (!open || !useEditorial) {
      setPanelCoords(null);
      return undefined;
    }

    const update = () => {
      const el = triggerRef.current;
      if (!el) return;
      const anchor =
        el.closest("header")?.getBoundingClientRect() ??
        el.closest("nav")?.getBoundingClientRect() ??
        el.getBoundingClientRect();
      const bottomReserve = 4.25 * 16 + 12;
      setPanelCoords({
        top: anchor.bottom,
        left: 0,
        width: window.innerWidth,
        maxHeight: Math.max(
          280,
          window.innerHeight - anchor.bottom - bottomReserve,
        ),
      });
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, useEditorial]);

  // Opened with the keyboard (Enter/Space): move focus to the active category once the panel shows.
  // A mouse or touch open leaves focus where it is.
  const keyboardOpen = useRef(false);
  useEffect(() => {
    if (!open) {
      keyboardOpen.current = false;
      return;
    }
    if (!keyboardOpen.current || !useEditorial || !ready || !panelCoords) return;
    const target = panelRef.current?.querySelector('button[aria-current="true"]');
    if (!target) return;
    keyboardOpen.current = false;
    target.focus({ preventScroll: true });
  }, [open, useEditorial, ready, panelCoords, activeCategoryId]);

  const handleNavigate = useCallback(() => {
    close();
    onNavigate?.();
  }, [close, onNavigate]);

  const triggerClassName = [
    variant === "desktop"
      ? styles.trigger
      : variant === "mobile"
        ? styles.mobileTrigger
        : styles.topbarTrigger,
    pressStyles.press,
    variant === "topbar" ? pressStyles.bar : "",
  ]
    .filter(Boolean)
    .join(" ");

  const bodyContent = (
    <>
      <CatalogStatus
        loadState={loadState}
        isEmpty={loadState === "ready" && sections.length === 0}
        editorial={useEditorial}
      />
      {ready &&
        (useEditorial ? (
          <DesktopMegaPanel
            sections={sections}
            activeCategoryId={activeCategoryId}
            onSelectCategory={selectCategory}
            onNavigate={handleNavigate}
          />
        ) : (
          <MobileLookbook
            sections={sections}
            activeCategoryId={activeCategoryId}
            openSubcategoryId={activeSubcategoryId}
            onSelectCategory={selectCategory}
            onToggleSubcategory={toggleSubcategory}
            onNavigate={handleNavigate}
          />
        ))}
    </>
  );

  const overlay =
    open && mounted && (isDrawer || panelCoords)
      ? createPortal(
          isDrawer ? (
            <>
              <button
                type="button"
                className={`${styles.backdrop} ${pressStyles.press} ${pressStyles.flat}`}
                aria-label={t("closeMenu")}
                aria-busy={closing || undefined}
                onClick={(event) => pressClose(event, close, { release: true })}
              />
              <div
                id={panelId}
                className={styles.drawer}
                role="dialog"
                aria-modal="true"
                aria-label={t("browse")}
              >
                <header className={styles.drawerHeader}>
                  <h2 className={styles.drawerTitle}>{t("services")}</h2>
                  <button
                    type="button"
                    className={`${styles.iconButton} ${pressStyles.press}`}
                    onClick={(event) => pressClose(event, close, { release: true })}
                    aria-busy={closing || undefined}
                    aria-label={t("close")}
                  >
                    <X size={20} aria-hidden />
                  </button>
                </header>
                <div className={styles.drawerBody}>{bodyContent}</div>
              </div>
            </>
          ) : (
            <div
              ref={panelRef}
              id={panelId}
              className={styles.desktopPanel}
              role="dialog"
              aria-label={t("browse")}
              style={
                panelCoords
                  ? {
                      top: panelCoords.top,
                      left: panelCoords.left,
                      width: panelCoords.width,
                      maxHeight: panelCoords.maxHeight,
                    }
                  : undefined
              }
            >
              <div className={styles.desktopBody}>{bodyContent}</div>
            </div>
          ),
          document.body,
        )
      : null;

  return (
    <div
      className={styles.wrap}
      onMouseEnter={variant !== "mobile" ? () => void ensureCatalog() : undefined}
    >
      <button
        ref={triggerRef}
        type="button"
        className={triggerClassName}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-haspopup={isDrawer ? "dialog" : "true"}
        aria-label={t("services")}
        aria-current={isActive ? "page" : undefined}
        aria-busy={busy || undefined}
        onClick={(event) => {
          // detail is 0 when Enter or Space made the click.
          keyboardOpen.current = !open && event.detail === 0;
          press(event, toggle, { release: true });
        }}
      >
        {variant === "desktop" || variant === "mobile" ? (
          <span>{t("services")}</span>
        ) : (
          <>
            <Scissors size={22} strokeWidth={1} className={styles.topbarIcon} aria-hidden />
            <span className={styles.topbarLabel}>{t("services")}</span>
          </>
        )}
      </button>
      {overlay}
    </div>
  );
}
