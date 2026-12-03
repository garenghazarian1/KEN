/** Client-only assistant helpers. Visible panel copy lives in components/AssistantWidget/messages. */

import { getActiveCampaign, tCampaign } from "@/lib/business/campaigns";

const BASE_LAUNCHER_TIPS = [
  "Ask me anything — we're here to serve you.",
  "Glow with us — explore treatments tailored to you.",
  "Prices, locations, booking tips — tap Ani now.",
];

/**
 * Offer chip source for the panel. null = no active campaign (no offer chip).
 * "" = campaign without a theme name (the panel shows a generic offer chip).
 * The chip wording itself lives in AssistantWidget/messages.
 * @param {string} [locale]
 * @param {Date} [now]
 * @returns {string | null}
 */
export function getAssistantOfferTheme(locale = "en", now = new Date()) {
  const campaign = getActiveCampaign(now);
  if (!campaign) return null;
  return tCampaign(campaign.theme, locale) || "";
}

/**
 * Launcher tip rotation. When a campaign is active, include a promo tip first.
 * @param {Date} [now]
 * @returns {string[]}
 */
export function getAssistantLauncherTips(now = new Date()) {
  const campaign = getActiveCampaign(now);
  if (!campaign) return BASE_LAUNCHER_TIPS;

  const cta = tCampaign(campaign.primaryCta, "en");
  const theme = tCampaign(campaign.theme, "en");
  return [cta || theme, ...BASE_LAUNCHER_TIPS];
}

/** @deprecated Prefer getAssistantLauncherTips() so campaign tips stay in sync. */
export const ASSISTANT_LAUNCHER_TIPS = BASE_LAUNCHER_TIPS;

export const ASSISTANT_LAUNCHER_TIP_MS = 4200;
