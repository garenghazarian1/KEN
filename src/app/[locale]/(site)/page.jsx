import { getTranslations } from "next-intl/server";
import HeroFrame from "@/components/hero/HeroFrame";
import JsonLd from "@/components/seo/JsonLd";
import { stores } from "@/data/stores";
import {
  BASE_URL,
  BUSINESS,
  CONTACT,
  IMAGES,
  getSocialMediaArray,
} from "@/config/constants";
import { getCampaignCached } from "@/lib/business/campaignCache";
import HomeRestGate from "@/components/home/HomeRestGate";
import ClientMessages from "@/i18n/ClientMessages";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import styles from "./mainPage.module.css";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HomePage" });
  const meta = readMeta(t);
  const base = pageMetadata({
    locale,
    path: "/",
    meta,
    images: [{ url: IMAGES.hero, alt: meta.title }],
  });
  return { ...base, twitter: { ...base.twitter, images: [IMAGES.hero] } };
}

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "BeautySalon",
  name: BUSINESS.name,
  url: BASE_URL,
  telephone: CONTACT.primaryPhone,
  image: IMAGES.hero,
  address: stores.map((store) => ({
    "@type": "PostalAddress",
    streetAddress: store.street,
    addressLocality: store.city,
    postalCode: store.zipCode,
    addressCountry: BUSINESS.location.countryCode,
  })),
  sameAs: getSocialMediaArray(),
};

export default async function Home() {
  const { campaign } = await getCampaignCached();

  return (
    <ClientMessages namespaces={["Hero", "CampaignFilm", "CampaignPoster"]}>
      <main className={styles.main}>
        <JsonLd data={localBusinessJsonLd} />
        <HeroFrame />
        <HomeRestGate campaign={campaign} />
      </main>
    </ClientMessages>
  );
}
