import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import JsonLd from "@/components/seo/JsonLd";
import styles from "./delete-account.module.css";
import { BUSINESS, getFullUrl } from "@/config/constants";
import { pageMetadata, readMeta } from "@/i18n/metadata";

const DELETE_EMAIL = "garenghazarian1@gmail.com";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "DeleteAccountPage" });
  const metadata = pageMetadata({
    locale,
    path: "/deleteAccount",
    meta: readMeta(t, { brand: BUSINESS.name }),
    twitter: true,
  });
  return { ...metadata, openGraph: { ...metadata.openGraph, type: "article" } };
}

export default function DeleteAccountPage() {
  const t = useTranslations("DeleteAccountPage");
  const locale = useLocale();
  const brand = BUSINESS.name;

  const deleteJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: t("faq.question"),
        acceptedAnswer: {
          "@type": "Answer",
          text: t("faq.answer", { email: DELETE_EMAIL }),
        },
      },
    ],
    url: getFullUrl(`/${locale}/deleteAccount`),
    name: t("meta.title", { brand }),
  };

  const mailHref = `mailto:${DELETE_EMAIL}?subject=${encodeURIComponent(
    t("emailSubject"),
  )}&body=${encodeURIComponent(t("emailBody"))}`;

  return (
    <main className={styles.container}>
      <JsonLd data={deleteJsonLd} />
      <h1 className={styles.heading}>{t("heading")}</h1>
      <p>{t("intro", { brand })}</p>
      <p>{t("request")}</p>
      <p className={styles.email}>
        {t("emailLabel")}{" "}
        <a href={mailHref} className={styles.emailLink}>
          <strong>{DELETE_EMAIL}</strong>
        </a>
      </p>
      <p>{t("timeline")}</p>
    </main>
  );
}
