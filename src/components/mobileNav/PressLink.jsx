"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { usePressFeedback } from "./usePressFeedback";
import pressStyles from "./pressFeedback.module.css";

/** `pathname` is the page path without the /en or /ar prefix. */
function samePlace(href, pathname) {
  try {
    const next = new URL(href, window.location.origin);
    return next.pathname === pathname && next.search === window.location.search;
  } catch {
    return false;
  }
}

function classNames(...parts) {
  return parts.filter(Boolean).join(" ");
}

/** Accessible name while a press is opening the next page or app. */
export function useOpeningName() {
  const t = useTranslations("PressLink");
  return (busy, name) => (busy ? t("opening") : name);
}

export function OpeningMark({ show }) {
  const t = useTranslations("PressLink");
  if (!show) return null;
  return (
    <span className={pressStyles.opening}>
      <span className={pressStyles.spinner} aria-hidden="true" />
      {t("opening")}
    </span>
  );
}

export default function PressLink({
  href,
  external = false,
  blank = false,
  showOpening = false,
  insetFocus = false,
  className,
  onAction,
  children,
  prefetch = false,
  "aria-label": ariaLabel,
  ...rest
}) {
  const router = useRouter();
  const pathname = usePathname();
  const openingName = useOpeningName();
  const { busy, press } = usePressFeedback();

  const onClick = (event) => {
    press(
      event,
      ({ href: liveHref }) => {
        onAction?.(liveHref);
        if (external) {
          if (blank) {
            window.open(liveHref || href, "_blank", "noopener,noreferrer");
            return;
          }
          window.location.assign(liveHref || href);
          return;
        }
        if (samePlace(href, pathname)) return "stay";
        router.push(href);
      },
      { external },
    );
  };

  const shared = {
    ...rest,
    className: classNames(
      pressStyles.press,
      showOpening ? pressStyles.host : "",
      insetFocus ? pressStyles.bar : "",
      className,
    ),
    "aria-busy": busy || undefined,
    "aria-label": showOpening ? openingName(busy, ariaLabel) : ariaLabel,
    onClick,
  };

  const face = (
    <>
      {children}
      {showOpening ? <OpeningMark show={busy} /> : null}
    </>
  );

  if (external) {
    return (
      <a
        {...shared}
        href={href}
        target={blank ? "_blank" : undefined}
        rel={blank ? "noopener noreferrer" : undefined}
      >
        {face}
      </a>
    );
  }

  return (
    <Link {...shared} href={href} prefetch={prefetch}>
      {face}
    </Link>
  );
}
