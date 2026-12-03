import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { WHATSAPP_CONTACTS } from "@/config/constants";
import { bookingMessage } from "@/components/bookingDock/bookingMessage";
import styles from "./BookingGuide.module.css";

/** "Galleria or Rixos"; `or` is the page-language word. */
function branchChoice(contacts, or, fallback) {
  const names = contacts.map((contact) => contact.shortLabel).filter(Boolean);
  if (names.length === 0) return fallback;
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")} ${or} ${names[names.length - 1]}`;
}

export function BookingHint() {
  const t = useTranslations("BookingHint");
  if (!WHATSAPP_CONTACTS.length) return null;
  const branches = branchChoice(WHATSAPP_CONTACTS, t("or"), t("whatsapp"));

  return (
    <p className={styles.hint}>
      <span className={styles.hintLead}>{t("lead")}</span> {t("text", { branches })}{" "}
      <Link href="/services/how-to-book" className={styles.hintLink}>
        {t("seeHow")}
      </Link>
    </p>
  );
}

export function BookingGuide() {
  const t = useTranslations("BookingGuide");
  const tHint = useTranslations("BookingHint");
  const tDock = useTranslations("BookingDock");
  const first = WHATSAPP_CONTACTS[0];
  const branch = first?.shortLabel ?? "Galleria";
  const others = WHATSAPP_CONTACTS.slice(1)
    .map((contact) => contact.shortLabel)
    .filter(Boolean);
  const branches = branchChoice(WHATSAPP_CONTACTS, tHint("or"), tHint("whatsapp"));
  const sample = bookingMessage(branch, [{ name: t("sampleService") }], tDock);

  return (
    <article className={styles.page}>
      <h1 className={styles.title}>{t("title")}</h1>
      <p className={styles.lead}>{t("lead")}</p>
      <ol className={styles.steps}>
        <li>
          <strong>{t("step1Lead")}</strong> {t("step1")}
        </li>
        <li>
          <strong>{t("step2Lead")}</strong> {t("step2")}
        </li>
        <li>
          <strong>{t("step3Lead")}</strong> {t("step3", { branches })}
        </li>
      </ol>
      <h2 className={styles.subhead}>{t("messageHead")}</h2>
      <p className={styles.message}>{sample}</p>
      {others.length > 0 ? (
        <p className={styles.note}>
          {t("othersNote", { branches: others.join(` ${t("and")} `) })}
        </p>
      ) : null}
      <p className={styles.note}>{t("roundButtonNote")}</p>
      <Link href="/services" className={styles.backLink}>
        {t("back")}
      </Link>
    </article>
  );
}
