/**
 * WhatsApp text for a booking list, in the page language.
 * `t` is the BookingDock translator (client `useTranslations` or server `getTranslations`).
 * Service names go in as they are; branch names stay as they are.
 * @param {string} branch
 * @param {{ name: string }[]} services
 * @param {(key: string, values?: Record<string, string>) => string} t
 */
export function bookingMessage(branch, services, t) {
  const lines = services.map((service) => `- ${service.name}`).join("\n");
  return `${t("messageGreeting", { branch })}\n${t("messageIntro")}\n${lines}`;
}
