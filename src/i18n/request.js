import { getRequestConfig } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { CAMPAIGN_TIMEZONE } from "@/data/campaigns";
import { toLocale } from "./routing";
import { messagesFor } from "./messages";

/**
 * The locale comes from the [locale] URL segment (next/root-params), not from
 * headers, so pages stay static. Callers outside [locale] (route handlers)
 * pass `locale` to getTranslations, so the URL getter is not called there.
 */
export default getRequestConfig(async ({ locale }) => {
  const resolved = toLocale(locale ?? (await rootLocale()));
  return {
    locale: resolved,
    messages: messagesFor(resolved),
    // The salon zone. Same constant the campaign dates use.
    timeZone: CAMPAIGN_TIMEZONE,
  };
});
