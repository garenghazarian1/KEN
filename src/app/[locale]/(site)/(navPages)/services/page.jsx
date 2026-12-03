import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import ServiceMenu from "@/components/serviceMenu/ServiceMenu";
import { BookingHint } from "@/components/serviceMenu/BookingGuide";
import styles from "@/components/serviceMenu/ServiceMenu.module.css";
import { BUSINESS } from "@/config/constants";
import { getServiceSectionsCached } from "@/lib/business/serviceCatalog";
import ClientMessages from "@/i18n/ClientMessages";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import { toLocale } from "@/i18n/routing";

/** Catalog is cached up to 1 hour. Admin changes show within an hour. */
export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ServicesPage" });
  return pageMetadata({
    locale,
    path: "/services",
    meta: readMeta(t, { brand: BUSINESS.name }),
  });
}

function queryValue(value) {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" && raw ? raw : null;
}

function ServiceMenuFallback() {
  const t = useTranslations("ServiceMenu");
  return (
    <div className={styles.container} aria-busy="true">
      <div className={styles.searchWrapper}>
        <div className={styles.searchBar}>
          <input
            type="search"
            className={styles.searchInput}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchLabel")}
            readOnly
          />
        </div>
      </div>
      <div className={styles.categoriesArea}>
        <div className={styles.board}>
          <div className={styles.categoryBar}>
            <ul className={styles.categoryRow} aria-hidden="true">
              <li className={styles.categoryItem}>
                <span className={styles.categoryButton}>&nbsp;</span>
              </li>
            </ul>
          </div>
          <BookingHint />
          <div className={styles.columns}>
            <section className={styles.column}>
              <h3 className={`${styles.columnHeading} ${styles.columnTitle}`}>&nbsp;</h3>
              <div className={styles.columnToggle} aria-hidden="true">
                &nbsp;
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

async function ServiceMenuData({ params, searchParams }) {
  const locale = toLocale((await params)?.locale);
  const query = await searchParams;
  let sections = [];
  let error = false;

  try {
    sections = await getServiceSectionsCached(locale);
  } catch {
    error = true;
  }

  return (
    <ServiceMenu
      sections={sections}
      error={error}
      initialCategory={queryValue(query?.category)}
      initialService={queryValue(query?.service)}
      initialSubcategories={queryValue(query?.sub)}
    />
  );
}

export default function ServicesPage(props) {
  const t = useTranslations("ServicesPage");
  return (
    <ClientMessages namespaces={["ServiceMenu", "BookingHint"]}>
      <h1 className="sr-only">{t("heading")}</h1>
      <Suspense fallback={<ServiceMenuFallback />}>
        <ServiceMenuData params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </ClientMessages>
  );
}
