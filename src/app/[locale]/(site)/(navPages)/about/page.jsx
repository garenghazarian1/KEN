import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import ClientMessages from "@/i18n/ClientMessages";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import Portfolio from "@/components/portfolio/Portfolio";
import JsonLd from "@/components/seo/JsonLd";
import {
  BASE_URL,
  BUSINESS,
  IMAGES,
  getSocialMediaArray,
  getFullUrl,
} from "@/config/constants";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AboutPage" });
  return pageMetadata({
    locale,
    path: "/about",
    meta: readMeta(t, { brand: BUSINESS.name }),
  });
}

/** Every about section, plus the contact block PageEight shows. */
const ABOUT_NAMESPACES = [
  "PageOne",
  "PageTwo",
  "PageThree",
  "PageFour",
  "PageFive",
  "PageSix",
  "PageSeven",
  "PageNine",
  "PageTen",
  "PageEleven",
  "PageTwelve",
  "PageThirteen",
  "PageFourteen",
  "PageFifteen",
  "PageSixteen",
  "PageSeventeen",
  "PageEighteen",
  "PageNineteen",
  "PageTwenty",
  "PageTwentyOne",
  "PageTwentyTwo",
  "PageTwentyThree",
  "PageTwentyFour",
  "PageTwentyFive",
  "PageTwentySix",
  "PageTwentySeven",
  "ContactContent",
];

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: `About ${BUSINESS.name}`,
  url: getFullUrl("/about"),
  mainEntity: {
    "@type": "Organization",
    name: BUSINESS.name,
    url: BASE_URL,
    logo: IMAGES.logo,
    sameAs: getSocialMediaArray(),
  },
};

export default function Home() {
  const t = useTranslations("AboutPage");
  return (
    <ClientMessages namespaces={ABOUT_NAMESPACES}>
      <h1 className="sr-only">{t("heading")}</h1>
      <JsonLd data={aboutJsonLd} />
      <Portfolio />
    </ClientMessages>
  );
}
