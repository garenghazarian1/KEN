import { getTranslations } from "next-intl/server";
import ClientMessages from "@/i18n/ClientMessages";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import { BUSINESS } from "@/config/constants";
import Gallery from "./Gallery";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "GalleryPage" });
  return pageMetadata({
    locale,
    path: "/gallery",
    meta: readMeta(t, { brand: BUSINESS.name }),
  });
}

export default function GalleryPage() {
  return (
    <ClientMessages namespaces={["Gallery"]}>
      <Gallery />
    </ClientMessages>
  );
}
