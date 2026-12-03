import CampaignFilm from "@/components/campaign/CampaignFilm";
import JsonLd from "@/components/seo/JsonLd";
import CampaignPoster from "@/components/campaign/CampaignPoster";
import OffersContent from "@/components/campaign/OffersContent";
import { getTranslations } from "next-intl/server";
import { BUSINESS, BASE_URL } from "@/config/constants";
import ClientMessages from "@/i18n/ClientMessages";
import { localizedPath, pageMetadata } from "@/i18n/metadata";
import { isCampaignActive, tCampaign } from "@/lib/business/campaigns";
import { getCampaignCached } from "@/lib/business/campaignCache";
import { CAMPAIGNS } from "@/data/campaigns";

const augustCampaign =
  CAMPAIGNS.find((c) => c.id === "august-2026") || CAMPAIGNS[0] || null;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "OffersPage" });
  const { campaign: active } = await getCampaignCached();
  const campaign = active || augustCampaign;
  const titleName = tCampaign(campaign?.theme, locale) || t("fallbackTitle");
  const description =
    tCampaign(
      active
        ? campaign.description || campaign.primaryCta
        : campaign?.heroSubtitle,
      locale
    ) || t("fallbackDescription", { brand: BUSINESS.name });
  const title = t("title", { name: titleName, brand: BUSINESS.name });

  return pageMetadata({ locale, path: "/offers", meta: { title, description } });
}

function offerItems(campaign, locale) {
  const packages = campaign.packages || [];
  if (packages.length) {
    return packages.map((pkg, index) => ({
      "@type": "Offer",
      position: index + 1,
      name: tCampaign(pkg.name, locale),
      price: pkg.promoPrice,
      priceCurrency: pkg.currency || "AED",
      availability: "https://schema.org/InStock",
      validThrough: `${campaign.endsOn}T23:59:59+04:00`,
    }));
  }

  return [
    {
      "@type": "Offer",
      position: 1,
      name: tCampaign(campaign.theme, locale) || tCampaign(campaign.primaryCta, locale),
      price: campaign.price?.amount ?? 0,
      priceCurrency: campaign.price?.currency || "AED",
      availability: "https://schema.org/InStock",
      validThrough: `${campaign.endsOn}T23:59:59+04:00`,
    },
  ];
}

export default async function OffersPage({ params }) {
  const { locale } = await params;
  const { campaign: active, now } = await getCampaignCached();
  const campaign = active || augustCampaign;
  const expired = campaign ? !isCampaignActive(campaign, new Date(now)) : true;
  const film = Boolean(active?.media);
  const poster = Boolean(active && !active.packages?.length && !active.media);

  const offerJsonLd =
    campaign && !expired
      ? {
          "@context": "https://schema.org",
          "@type": "OfferCatalog",
          name: tCampaign(campaign.theme, locale),
          url: `${BASE_URL}${localizedPath(locale, "/offers")}`,
          itemListElement: offerItems(campaign, locale),
        }
      : null;

  return (
    <ClientMessages namespaces={["CampaignFilm", "CampaignPoster", "OffersContent"]}>
      {offerJsonLd ? <JsonLd data={offerJsonLd} /> : null}
      {film ? (
        <CampaignFilm campaign={active} placement="page" />
      ) : poster ? (
        <CampaignPoster campaign={active} placement="page" />
      ) : (
        <OffersContent campaign={campaign} expired={expired} />
      )}
    </ClientMessages>
  );
}
