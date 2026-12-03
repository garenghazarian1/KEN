import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import JobPage from "@/components/careers/JobPage";
import styles from "@/components/careers/JobPage.module.css";
import { BUSINESS } from "@/config/constants";
import ClientMessages from "@/i18n/ClientMessages";
import { pageMetadata } from "@/i18n/metadata";
import { toLocale } from "@/i18n/routing";
import { getPublicJob, getPublicJobMeta, isPublicJobSlug, jobMetaDescription } from "@/lib/business/careers";

async function ConnectionMarker() {
  await connection();
  return null;
}

export async function generateMetadata(props) {
  const params = await props.params;
  const locale = toLocale(params?.locale);
  const slug = typeof params?.slug === "string" ? params.slug : "";
  if (!isPublicJobSlug(slug)) notFound();
  const t = await getTranslations({ locale, namespace: "Careers" });
  const tPage = await getTranslations({ locale, namespace: "CareersPage" });

  let meta = null;
  try {
    meta = await getPublicJobMeta(slug, t, locale);
  } catch (err) {
    if (typeof err?.digest === "string" && err.digest.includes("NEXT_NOT_FOUND")) throw err;
    return { title: tPage("meta.title") };
  }
  if (!meta) notFound();
  const description = jobMetaDescription(
    meta.summary,
    t("job.metaFallback", { title: meta.title, brand: BUSINESS.name })
  );
  return pageMetadata({
    locale,
    path: `/careers/${meta.publicSlug}`,
    meta: {
      title: tPage("jobTitle", { title: meta.title }),
      description,
      ogTitle: tPage("jobOgTitle", { title: meta.title, brand: BUSINESS.name }),
    },
    twitter: false,
  });
}

function JobFallback() {
  return <main className={styles.page} aria-busy="true" />;
}

async function CareerJobContent({ params }) {
  await connection();
  const resolved = await params;
  const locale = toLocale(resolved?.locale);
  const slug = typeof resolved?.slug === "string" ? resolved.slug : "";
  if (!isPublicJobSlug(slug)) notFound();
  const t = await getTranslations({ locale, namespace: "Careers" });

  let job = null;
  try {
    job = await getPublicJob(slug, t, locale);
  } catch (err) {
    if (typeof err?.digest === "string" && err.digest.includes("NEXT_NOT_FOUND")) throw err;
    return (
      <main className={styles.page}>
        <p className={styles.loadError} role="alert">
          {t("job.loadError")}
        </p>
      </main>
    );
  }

  if (!job) notFound();
  return (
    <ClientMessages namespaces={["Careers"]}>
      <JobPage job={job} />
    </ClientMessages>
  );
}

export default function CareerJobPage(props) {
  return (
    <>
      <Suspense fallback={null}>
        <ConnectionMarker />
      </Suspense>
      <Suspense fallback={<JobFallback />}>
        <CareerJobContent params={props.params} />
      </Suspense>
    </>
  );
}
