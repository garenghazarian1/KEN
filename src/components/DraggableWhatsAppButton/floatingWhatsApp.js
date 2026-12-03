import { WHATSAPP_CONTACTS } from "@/config/constants";
import { buildWhatsAppUrl } from "@/lib/adsAttribution";
import { recordOutbound } from "@/lib/leads/trackLead";

/** Same branch, number, and prefilled text as the floating WhatsApp button. */
export const FLOATING_WHATSAPP = WHATSAPP_CONTACTS.find(
  (contact) => contact.shortLabel === "Rixos"
);

/** Href without client-only ad attribution, safe for server HTML. `message` is the page-language text. */
export function floatingWhatsAppBaseHref(message = FLOATING_WHATSAPP.message) {
  return `https://wa.me/${FLOATING_WHATSAPP.number}?text=${encodeURIComponent(
    message
  )}`;
}

export function floatingWhatsAppHref(message = FLOATING_WHATSAPP.message) {
  return buildWhatsAppUrl({
    number: FLOATING_WHATSAPP.number,
    message,
  });
}

export function trackFloatingWhatsApp(href, placement = "floating") {
  recordOutbound(href, {
    branch: "rixos",
    gtm: true,
    gtmBranch: "Rixos",
    placement,
  });
}
