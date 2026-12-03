import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import styles from "./CareersBoard.module.css";

export function CareersHeader() {
  const t = useTranslations("Careers.board");
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>
        <span className={styles.titleLine1}>{t("titleLine1")}</span>
        <span className={styles.titleLine2}>{t("titleLine2")}</span>
      </h1>
      <p className={styles.subtitle}>{t("subtitle")}</p>
    </header>
  );
}

export default function CareersBoard({ jobs = [], error = false }) {
  const t = useTranslations("Careers");
  return (
    <main className={styles.page}>
      <CareersHeader />

      {error ? (
        <p className={styles.status} role="alert">
          {t("board.loadError")}
        </p>
      ) : jobs.length === 0 ? (
        <p className={styles.status}>{t("board.empty")}</p>
      ) : (
        <ul className={styles.list}>
          {jobs.map((job) => {
            const body = (
              <>
                {job.professionImageUrl ? (
                  <span className={styles.thumb}>
                    <Image
                      src={job.professionImageUrl}
                      alt=""
                      fill
                      sizes="(max-width: 767px) 100vw, 8rem"
                    />
                  </span>
                ) : null}
                <span className={styles.copy}>
                  <span className={styles.role}>{job.title}</span>
                  {job.location ? <span className={styles.location}>{job.location}</span> : null}
                  {job.deadlineLabel ? (
                    <span className={styles.deadline}>
                      {job.closed ? t("facts.closedOn") : t("facts.appliesUntil")}{" "}
                      {job.deadlineLabel}
                    </span>
                  ) : null}
                </span>
                {job.closed ? (
                  <span className={styles.closed}>{t("board.closed")}</span>
                ) : (
                  <span className={styles.cta}>
                    {t("board.viewRole")}
                    <ChevronRight
                      size={18}
                      strokeWidth={1.75}
                      className={styles.chevron}
                      aria-hidden
                    />
                  </span>
                )}
              </>
            );

            return (
              <li key={job.id || job.publicSlug}>
                {job.closed ? (
                  <div className={`${styles.row} ${styles.rowClosed}`}>{body}</div>
                ) : (
                  <Link className={styles.row} href={`/careers/${job.publicSlug}`}>
                    {body}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
