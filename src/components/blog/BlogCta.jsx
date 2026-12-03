"use client";

import { useTranslations } from "next-intl";
import { CalendarCheck, MessageCircle } from "lucide-react";
import PressLink, { OpeningMark, useOpeningName } from "@/components/mobileNav/PressLink";
import { usePressFeedback } from "@/components/mobileNav/usePressFeedback";
import pressStyles from "@/components/mobileNav/pressFeedback.module.css";
import {
  FLOATING_WHATSAPP,
  floatingWhatsAppBaseHref,
  floatingWhatsAppHref,
  trackFloatingWhatsApp,
} from "@/components/DraggableWhatsAppButton/floatingWhatsApp";
import { BOOKING_OPEN_EVENT, readBookingServices, toggleBookingService } from "@/components/bookingDock/bookingList";
import { BOOKING_URL } from "@/config/constants";
import styles from "./BlogCta.module.css";

/** Same branch and number as the floating WhatsApp button. Ad attribution is added at tap time. */
function WhatsAppCta({ label }) {
  const t = useTranslations("Blog");
  const openingName = useOpeningName();
  const { busy, press } = usePressFeedback();
  const message = t("whatsappMessage", { branch: FLOATING_WHATSAPP.shortLabel });

  const onClick = (event) => {
    press(
      event,
      () => {
        const href = floatingWhatsAppHref(message);
        trackFloatingWhatsApp(href, "blog");
        window.open(href, "_blank", "noopener,noreferrer");
      },
      { external: true },
    );
  };

  return (
    <a
      className={`${pressStyles.press} ${pressStyles.host} ${styles.cta}`}
      href={floatingWhatsAppBaseHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-busy={busy || undefined}
      aria-label={openingName(busy, label)}
      onClick={onClick}
    >
      <span className={styles.face}>
        <MessageCircle size={18} strokeWidth={1.75} aria-hidden />
        {label}
      </span>
      <OpeningMark show={busy} />
    </a>
  );
}

/** Adds the service to the booking list and opens the booking panel (WhatsApp per branch). */
function ServiceCta({ label, service }) {
  const openingName = useOpeningName();
  const { busy, press } = usePressFeedback();

  const onClick = (event) => {
    press(
      event,
      () => {
        const listed = readBookingServices().some((entry) => entry.id === service.id);
        if (!listed) toggleBookingService(service);
        window.dispatchEvent(new CustomEvent(BOOKING_OPEN_EVENT, { detail: { id: service.id } }));
      },
      { release: true },
    );
  };

  return (
    <button
      type="button"
      className={`${pressStyles.press} ${pressStyles.host} ${styles.cta}`}
      aria-busy={busy || undefined}
      aria-label={openingName(busy, label)}
      onClick={onClick}
    >
      <span className={styles.face}>
        <CalendarCheck size={18} strokeWidth={1.75} aria-hidden />
        {label}
      </span>
      <OpeningMark show={busy} />
    </button>
  );
}

/**
 * A post button. `target` is "booking", "whatsapp", or `{ serviceId }`.
 * `service` is `{ id, name }` when the service still exists in the catalog;
 * without it a service button links to the services page.
 */
export default function BlogCta({ label, target, service = null }) {
  if (target === "whatsapp") return <WhatsAppCta label={label} />;

  if (target !== "booking" && service) return <ServiceCta label={label} service={service} />;

  const booking = target === "booking";
  return (
    <PressLink
      href={booking ? BOOKING_URL : "/services"}
      external={booking}
      blank={booking}
      showOpening
      prefetch={!booking}
      className={styles.cta}
      aria-label={label}
    >
      <span className={styles.face}>
        <CalendarCheck size={18} strokeWidth={1.75} aria-hidden />
        {label}
      </span>
    </PressLink>
  );
}
