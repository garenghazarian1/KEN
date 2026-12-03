"use client";

import { useLocale, useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import pressStyles from "@/components/mobileNav/pressFeedback.module.css";
import { useOpeningName } from "@/components/mobileNav/PressLink";
import { usePressFeedback } from "@/components/mobileNav/usePressFeedback";
import { languageSwitchPath } from "@/lib/blog/blogSwitch";

function classNames(...parts) {
  return parts.filter(Boolean).join(" ");
}

/**
 * Shows the same page in the other language. The pressed state paints first,
 * then the router swaps /en and /ar and keeps the path, query, and hash.
 * On a guide not written in the other language it opens that language's guide list.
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
      const hasTarget = Boolean(
        document.querySelector(`link[rel="alternate"][hreflang="${target}"]`),
      );
      const nextPath = languageSwitchPath(pathname, hasTarget);
      const href = nextPath === pathname ? `${pathname}${search}${hash}` : nextPath;
      router.replace(href, { locale: target, scroll: false });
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
