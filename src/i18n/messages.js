/**
 * Every message pair in the app, imported statically (no fs, no template
 * imports) so the bundler traces them. Each `messages/<locale>.json` file
 * holds one or more namespaces, named after the component that uses them.
 *
 * This module is server-only in practice: client components get a picked
 * subset through `ClientMessages` (src/i18n/ClientMessages.jsx).
 */
import siteEn from "@/app/[locale]/messages/en.json";
import siteAr from "@/app/[locale]/messages/ar.json";
import homeEn from "@/app/[locale]/(site)/messages/en.json";
import homeAr from "@/app/[locale]/(site)/messages/ar.json";
import offersEn from "@/app/[locale]/(site)/(navPages)/offers/messages/en.json";
import offersAr from "@/app/[locale]/(site)/(navPages)/offers/messages/ar.json";
import cookieNoticeEn from "@/app/[locale]/(site)/cookie-notice/messages/en.json";
import cookieNoticeAr from "@/app/[locale]/(site)/cookie-notice/messages/ar.json";
import deleteAccountEn from "@/app/[locale]/(site)/deleteAccount/messages/en.json";
import deleteAccountAr from "@/app/[locale]/(site)/deleteAccount/messages/ar.json";
import imprintEn from "@/app/[locale]/(site)/imprint/messages/en.json";
import imprintAr from "@/app/[locale]/(site)/imprint/messages/ar.json";
import privacyEn from "@/app/[locale]/(site)/privacy/messages/en.json";
import privacyAr from "@/app/[locale]/(site)/privacy/messages/ar.json";
import termsEn from "@/app/[locale]/(site)/terms-of-use/messages/en.json";
import termsAr from "@/app/[locale]/(site)/terms-of-use/messages/ar.json";
import testErrorEn from "@/app/[locale]/(site)/test-error/messages/en.json";
import testErrorAr from "@/app/[locale]/(site)/test-error/messages/ar.json";
import testLoadingEn from "@/app/[locale]/(site)/test-loading/messages/en.json";
import testLoadingAr from "@/app/[locale]/(site)/test-loading/messages/ar.json";
import aboutEn from "@/app/[locale]/(site)/(navPages)/about/messages/en.json";
import aboutAr from "@/app/[locale]/(site)/(navPages)/about/messages/ar.json";
import contactPageEn from "@/app/[locale]/(site)/(navPages)/contact/messages/en.json";
import contactPageAr from "@/app/[locale]/(site)/(navPages)/contact/messages/ar.json";
import drinksPageEn from "@/app/[locale]/(site)/(navPages)/drinks/messages/en.json";
import drinksPageAr from "@/app/[locale]/(site)/(navPages)/drinks/messages/ar.json";
import galleryEn from "@/app/[locale]/(site)/(navPages)/gallery/messages/en.json";
import galleryAr from "@/app/[locale]/(site)/(navPages)/gallery/messages/ar.json";
import servicesEn from "@/app/[locale]/(site)/(navPages)/services/messages/en.json";
import servicesAr from "@/app/[locale]/(site)/(navPages)/services/messages/ar.json";
import componentsEn from "@/components/messages/en.json";
import componentsAr from "@/components/messages/ar.json";
import assistantEn from "@/components/AssistantWidget/messages/en.json";
import assistantAr from "@/components/AssistantWidget/messages/ar.json";
import bookingDockEn from "@/components/bookingDock/messages/en.json";
import bookingDockAr from "@/components/bookingDock/messages/ar.json";
import campaignEn from "@/components/campaign/messages/en.json";
import blogEn from "@/components/blog/messages/en.json";
import blogAr from "@/components/blog/messages/ar.json";
import careersEn from "@/components/careers/messages/en.json";
import careersAr from "@/components/careers/messages/ar.json";
import campaignAr from "@/components/campaign/messages/ar.json";
import contactEn from "@/components/contact/messages/en.json";
import contactAr from "@/components/contact/messages/ar.json";
import drinksMenuEn from "@/components/drinksMenu/messages/en.json";
import drinksMenuAr from "@/components/drinksMenu/messages/ar.json";
import footerEn from "@/components/footer/messages/en.json";
import footerAr from "@/components/footer/messages/ar.json";
import heroEn from "@/components/hero/messages/en.json";
import heroAr from "@/components/hero/messages/ar.json";
import languageSwitchEn from "@/components/languageSwitch/messages/en.json";
import languageSwitchAr from "@/components/languageSwitch/messages/ar.json";
import loadingEn from "@/components/loading/messages/en.json";
import loadingAr from "@/components/loading/messages/ar.json";
import mobileNavEn from "@/components/mobileNav/messages/en.json";
import mobileNavAr from "@/components/mobileNav/messages/ar.json";
import notFoundEn from "@/components/notFound/messages/en.json";
import notFoundAr from "@/components/notFound/messages/ar.json";
import portfolioEn from "@/components/portfolio/messages/en.json";
import portfolioAr from "@/components/portfolio/messages/ar.json";
import serviceMenuEn from "@/components/serviceMenu/messages/en.json";
import serviceMenuAr from "@/components/serviceMenu/messages/ar.json";
import servicesMegaMenuEn from "@/components/loading/navbar/ServicesMegaMenu/messages/en.json";
import servicesMegaMenuAr from "@/components/loading/navbar/ServicesMegaMenu/messages/ar.json";

/** One entry per messages folder. `file` is the folder, for the key-match test. */
export const MESSAGE_PAIRS = [
  { file: "src/app/[locale]/messages", en: siteEn, ar: siteAr },
  { file: "src/app/[locale]/(site)/messages", en: homeEn, ar: homeAr },
  { file: "src/app/[locale]/(site)/(navPages)/offers/messages", en: offersEn, ar: offersAr },
  { file: "src/app/[locale]/(site)/(navPages)/services/messages", en: servicesEn, ar: servicesAr },
  { file: "src/app/[locale]/(site)/cookie-notice/messages", en: cookieNoticeEn, ar: cookieNoticeAr },
  { file: "src/app/[locale]/(site)/deleteAccount/messages", en: deleteAccountEn, ar: deleteAccountAr },
  { file: "src/app/[locale]/(site)/imprint/messages", en: imprintEn, ar: imprintAr },
  { file: "src/app/[locale]/(site)/privacy/messages", en: privacyEn, ar: privacyAr },
  { file: "src/app/[locale]/(site)/terms-of-use/messages", en: termsEn, ar: termsAr },
  { file: "src/app/[locale]/(site)/test-error/messages", en: testErrorEn, ar: testErrorAr },
  { file: "src/app/[locale]/(site)/test-loading/messages", en: testLoadingEn, ar: testLoadingAr },
  { file: "src/app/[locale]/(site)/(navPages)/about/messages", en: aboutEn, ar: aboutAr },
  { file: "src/app/[locale]/(site)/(navPages)/contact/messages", en: contactPageEn, ar: contactPageAr },
  { file: "src/app/[locale]/(site)/(navPages)/drinks/messages", en: drinksPageEn, ar: drinksPageAr },
  { file: "src/app/[locale]/(site)/(navPages)/gallery/messages", en: galleryEn, ar: galleryAr },
  { file: "src/components/messages", en: componentsEn, ar: componentsAr },
  { file: "src/components/AssistantWidget/messages", en: assistantEn, ar: assistantAr },
  { file: "src/components/bookingDock/messages", en: bookingDockEn, ar: bookingDockAr },
  { file: "src/components/campaign/messages", en: campaignEn, ar: campaignAr },
  { file: "src/components/blog/messages", en: blogEn, ar: blogAr },
  { file: "src/components/careers/messages", en: careersEn, ar: careersAr },
  { file: "src/components/contact/messages", en: contactEn, ar: contactAr },
  { file: "src/components/drinksMenu/messages", en: drinksMenuEn, ar: drinksMenuAr },
  { file: "src/components/footer/messages", en: footerEn, ar: footerAr },
  { file: "src/components/hero/messages", en: heroEn, ar: heroAr },
  { file: "src/components/languageSwitch/messages", en: languageSwitchEn, ar: languageSwitchAr },
  { file: "src/components/loading/messages", en: loadingEn, ar: loadingAr },
  { file: "src/components/mobileNav/messages", en: mobileNavEn, ar: mobileNavAr },
  { file: "src/components/notFound/messages", en: notFoundEn, ar: notFoundAr },
  { file: "src/components/portfolio/messages", en: portfolioEn, ar: portfolioAr },
  { file: "src/components/serviceMenu/messages", en: serviceMenuEn, ar: serviceMenuAr },
  {
    file: "src/components/loading/navbar/ServicesMegaMenu/messages",
    en: servicesMegaMenuEn,
    ar: servicesMegaMenuAr,
  },
];

function merge(locale) {
  const all = {};
  for (const pair of MESSAGE_PAIRS) {
    for (const [namespace, value] of Object.entries(pair[locale])) {
      if (namespace in all) {
        throw new Error(`Duplicate message namespace "${namespace}" in ${pair.file}`);
      }
      all[namespace] = value;
    }
  }
  return all;
}

const BY_LOCALE = { en: merge("en"), ar: merge("ar") };

/** @param {"en" | "ar"} locale */
export function messagesFor(locale) {
  return BY_LOCALE[locale] ?? BY_LOCALE.en;
}

/**
 * Client chrome on every page. Only these namespaces go to the browser from
 * the layout; heavy client pieces add their own through ClientMessages.
 */
export const SHELL_NAMESPACES = [
  "PressLink",
  "MobileNavTop",
  "MobileNavBottom",
  "LanguageSwitch",
  "Footer",
  "AssistantWidget",
  "BookingDock",
  "ErrorBoundary",
  "ServicesMegaMenu",
];

/**
 * @param {Record<string, unknown>} messages
 * @param {string[]} namespaces
 */
export function pickMessages(messages, namespaces) {
  const picked = {};
  for (const namespace of namespaces) {
    if (!(namespace in messages)) {
      throw new Error(`Unknown message namespace "${namespace}"`);
    }
    picked[namespace] = messages[namespace];
  }
  return picked;
}
