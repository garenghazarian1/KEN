import { getTranslations } from "next-intl/server";
import ClientMessages from "@/i18n/ClientMessages";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import ContactContent from "@/components/contact/ContactContent";
import JsonLd from "@/components/seo/JsonLd";
import { stores } from "@/data/stores";
import {
  BASE_URL,
  BUSINESS,
  getSocialMediaArray,
  getFullUrl,
} from "@/config/constants";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ContactPage" });
  return pageMetadata({
    locale,
    path: "/contact",
    meta: readMeta(t, { brand: BUSINESS.name }),
  });
}

const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: `Contact ${BUSINESS.name}`,
  url: getFullUrl("/contact"),
  contactPoint: stores.map((store) => ({
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: store.mobile,
    areaServed: BUSINESS.location.countryCode,
  })),
  mainEntity: {
    "@type": "Organization",
    name: BUSINESS.name,
    url: BASE_URL,
    sameAs: getSocialMediaArray(),
  },
};

export default function ContactPage() {
  return (
    <ClientMessages namespaces={["ContactContent"]}>
      <JsonLd data={contactJsonLd} />
      <ContactContent stores={stores} />
    </ClientMessages>
  );
}
