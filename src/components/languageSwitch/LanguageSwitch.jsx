"use client";

import { useLocale, useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import pressStyles from "@/components/mobileNav/pressFeedback.module.css";
import { useOpeningName } from "@/components/mobileNav/PressLink";
import { usePressFeedback } from "@/components/mobileNav/usePressFeedback";

function classNames(...parts) {
  return parts.filter(Boolean).join(" ");
}

/**
 * Shows the same page in the other language. The pressed state paints first,
 * then the router swaps /en and /ar and keeps the path, query, and hash.
 * Styling comes from the bar that hosts it, so it matches its neighbours.
 * While busy it keeps its icon and label (like Services): the slot is too narrow for "Opening…".
 */
export default function LanguageSwitch({ className, iconClassName, labelClassName }) {
  const t = useTranslations("LanguageSwitch");
  const locale = useLocale();
  const target = locale === "ar" ? "en" : "ar";
  const pathname = usePathname();
  const router = useRouter();
  const openingName = useOpeningName();
  const { busy, press } = usePressFeedback();

  const onClick = (event) => {
    press(event, () => {
      const { search, hash } = window.location;
      router.replace(`${pathname}${search}${hash}`, { locale: target, scroll: false });
    });
  };

  return (
    <Link
      href={pathname}
      locale={target}
      prefetch={false}
      hrefLang={target}
      className={classNames(className, pressStyles.press, pressStyles.bar)}
      aria-label={openingName(busy, t("ariaLabel"))}
      aria-busy={busy || undefined}
      onClick={onClick}
    >
      <Languages size={22} strokeWidth={1} className={iconClassName} aria-hidden />
      <span className={labelClassName} lang={target} dir={target === "ar" ? "rtl" : "ltr"}>
        {t("label")}
      </span>
    </Link>
  );
}
