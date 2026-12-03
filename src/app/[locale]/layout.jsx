import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { inter, lora, loraItalic, notoNaskhArabic } from "@/app/ui/fonts";
import "../globals.css";
import { MobileNavTop, MobileNavBottom } from "@/components/mobileNav";
import FooterModern from "@/components/footer/Footer.modern";
// import AppInstallBanner from "@/components/AppInstallBanner/AppInstallBanner";
import AssistantWidget from "@/components/AssistantWidget/AssistantWidget";
import BookingDockGate from "@/components/bookingDock/BookingDockGate";
import { BookingProvider } from "@/components/bookingDock/bookingList";
import ClientLayout from "@/components/ClientLayout";
import ConsentAnalytics from "@/components/ConsentAnalytics/ConsentAnalytics";
import DeferredGoogleTag, { DelayedAnalytics } from "@/components/DeferredGoogleTag";
// import InitialLoader from "@/components/InitialLoader";
import { getPrerenderClock } from "@/lib/business/prerenderClock";
import styles from "./Layout.module.css";
import {
  APPLE_TOUCH_ICON_URL,
  BASE_URL,
  BUSINESS,
  IMAGES,
  METADATA_FAVICON_ICONS,
  THIRD_PARTY,
  WEB_APP_MANIFEST_URL,
} from "@/config/constants";
import ClientMessages from "@/i18n/ClientMessages";
import { localeAlternates, localizedPath } from "@/i18n/metadata";
import { isLocale, localeDir, LOCALES, OG_LOCALE } from "@/i18n/routing";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Site" });
  const title = t("title");
  const description = t("description");
  return {
    metadataBase: new URL(BASE_URL),
    title: {
      default: title,
      template: `%s | ${BUSINESS.name}`,
    },
    description,
    manifest: WEB_APP_MANIFEST_URL,
    icons: {
      icon: METADATA_FAVICON_ICONS,
      apple: APPLE_TOUCH_ICON_URL,
    },
    alternates: localeAlternates(locale, "/"),
    openGraph: {
      title,
      description,
      url: localizedPath(locale, "/"),
      siteName: BUSINESS.name,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((code) => code !== locale).map(
        (code) => OG_LOCALE[code],
      ),
      type: "website",
      images: [
        {
          url: IMAGES.hero,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [IMAGES.hero],
    },
  };
}

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { year } = await getPrerenderClock();
  const fontClasses = [inter.variable, lora.variable, loraItalic.variable];
  // The Arabic face is added on Arabic pages only.
  if (locale === "ar") fontClasses.push(notoNaskhArabic.variable);
  return (
    <html
      lang={locale}
      dir={localeDir(locale)}
      data-scroll-behavior="smooth"
      className={fontClasses.join(" ")}
    >
      <head>
        {/* A file, not inline: React would warn when it re-draws this layout on the client
            (language switch). Same code as before; see public/tracking-stubs.js. */}
        <script src="/tracking-stubs.js" async />
      </head>
      <body>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${THIRD_PARTY.googleTagManager.id}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <DeferredGoogleTag
          clarityId={
            process.env.VERCEL_ENV === "production" ? THIRD_PARTY.clarity.id : ""
          }
        />
        <ConsentAnalytics />
        {/* <InitialLoader /> */}
        {/* <AppInstallBanner /> */}
        <ClientMessages>
          <ClientLayout>
            <BookingProvider>
              <div className={styles.layoutContainer}>
                <Suspense
                  fallback={
                    <div className={styles.mobileNavTopWrapper} aria-hidden="true" />
                  }
                >
                  <div className={styles.mobileNavTopWrapper}>
                    <MobileNavTop />
                  </div>
                </Suspense>
                <div className={styles.childrenContainer}>{children}</div>
                <FooterModern year={year} />
                <Suspense
                  fallback={
                    <div className={styles.mobileNavBottomWrapper} aria-hidden="true" />
                  }
                >
                  <div className={styles.mobileNavBottomWrapper}>
                    <MobileNavBottom />
                  </div>
                </Suspense>
              </div>
              <AssistantWidget />
              <BookingDockGate />
            </BookingProvider>
          </ClientLayout>
        </ClientMessages>
        <DelayedAnalytics />
      </body>
    </html>
  );
}
