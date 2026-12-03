import { getTranslations } from "next-intl/server";
import ClientMessages from "@/i18n/ClientMessages";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import DrinksMenu from "@/components/drinksMenu/DrinksMenu";
import { BUSINESS } from "@/config/constants";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "DrinksPage" });
  return pageMetadata({
    locale,
    path: "/drinks",
    meta: readMeta(t, { brand: BUSINESS.name }),
  });
}

export default function DrinksPage() {
  return (
    <ClientMessages namespaces={["DrinksMenu"]}>
      <DrinksMenu />
    </ClientMessages>
  );
}

