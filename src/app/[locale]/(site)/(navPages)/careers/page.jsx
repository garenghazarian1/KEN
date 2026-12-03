import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import CareersBoard, { CareersHeader } from "@/components/careers/CareersBoard";
import styles from "@/components/careers/CareersBoard.module.css";
import { BUSINESS } from "@/config/constants";
import { pageMetadata, readMeta } from "@/i18n/metadata";
import { toLocale } from "@/i18n/routing";
import { getCareersBoard } from "@/lib/business/careers";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "CareersPage" });
  return pageMetadata({
    locale,
    path: "/careers",
    meta: readMeta(t, { brand: BUSINESS.name }),
    twitter: false,
  });
}

function CareersFallback() {
  return (
    <main className={styles.page} aria-busy="true">
      <CareersHeader />
    </main>
  );
}

async function CareersData({ params }) {
  await connection();
  const locale = toLocale((await params)?.locale);
  const t = await getTranslations({ locale, namespace: "Careers" });
  let jobs = [];
  let error = false;

  try {
    const board = await getCareersBoard({ t, locale });
    jobs = board.jobs;
  } catch {
    error = true;
  }

  return <CareersBoard jobs={jobs} error={error} />;
}

export default function CareersPage({ params }) {
  return (
    <Suspense fallback={<CareersFallback />}>
      <CareersData params={params} />
    </Suspense>
  );
}
