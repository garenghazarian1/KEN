import { getTranslations } from "next-intl/server";
import { BookingGuide } from "@/components/serviceMenu/BookingGuide";
import { BUSINESS } from "@/config/constants";
import { pageMetadata, readMeta } from "@/i18n/metadata";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HowToBookPage" });
  return pageMetadata({
    locale,
    path: "/services/how-to-book",
    meta: readMeta(t, { brand: BUSINESS.name }),
    twitter: false,
  });
}

export default function HowToBookPage() {
  return <BookingGuide />;
}
