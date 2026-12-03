import { ADMIN_PUBLIC_BASE_URL, BUSINESS_SLUG } from "@/config/constants";
import { LOCALES } from "@/i18n/routing";

/** Admin apply route rejects files larger than this. */
export const MAX_APPLY_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_APPLY_FILE_LABEL = "5 MB";

/** Same pattern the admin public job slug uses. */
export const PUBLIC_JOB_SLUG_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

const ADDRESS_KEYS = [
  "addressCountry",
  "addressCity",
  "addressArea",
  "addressStreet",
  "addressBuilding",
  "addressVilla",
  "addressZip",
];

const FIELD_KEYS = [
  "firstName",
  "lastName",
  "email",
  "phone",
  ...ADDRESS_KEYS,
  "linkedIn",
  "website",
  "github",
  "twitter",
  "otherSocial",
  "yearsExperience",
  "currentTitle",
  "salaryExpectation",
  "noticePeriod",
  "relocation",
  "workAuthorization",
  "availability",
  "coverLetter",
];

/*
 * Labels live in components/careers/messages (namespace "Careers").
 * Functions that need words take `t`, a translator for that namespace
 * (getTranslations on the server, useTranslations in the form, createTranslator in tests).
 */

const ADDRESS_SET = new Set(ADDRESS_KEYS);

export function isPublicJobSlug(slug) {
  return typeof slug === "string" && slug.length <= 200 && PUBLIC_JOB_SLUG_RE.test(slug);
}

const CAREER_DETAIL_RE = new RegExp(`^(?:/(?:${LOCALES.join("|")}))?/careers/([^/]+)$`);

/**
 * One job path, such as /en/careers/master-barber (or the old /careers/master-barber).
 * The board itself returns null.
 */
export function careerDetailSlug(pathname) {
  if (typeof pathname !== "string") return null;
  const match = pathname.match(CAREER_DETAIL_RE);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

const META_DESCRIPTION_MAX = 155;

/** Short search blurb from the job summary, else `fallback` (already in the page language). */
export function jobMetaDescription(summary, fallback) {
  const clean = String(summary || "").replace(/\s+/g, " ").trim();
  const text = clean || String(fallback || "");
  if (text.length <= META_DESCRIPTION_MAX) return text;
  const cut = text.slice(0, META_DESCRIPTION_MAX - 3);
  const space = cut.lastIndexOf(" ");
  const base = (space > 40 ? cut.slice(0, space) : cut).replace(/[.,;:]+$/, "");
  return `${base}...`;
}

function trimmed(value) {
  return typeof value === "string" ? value.trim() : "";
}

/** Admin text in the page language, then English, then the plain field. */
export function localeText(translations, fallback, locale = "en") {
  return (
    trimmed(translations?.[locale]) || trimmed(translations?.en) || trimmed(fallback)
  );
}

/** Dates and names in the page language, with Latin digits. */
export function intlLocale(locale) {
  return locale === "ar" ? "ar-u-nu-latn" : "en";
}

export function countryLabel(raw, locale = "en") {
  if (typeof raw !== "string" || !raw.trim()) return "";
  const value = raw.trim();
  if (/^[a-z]{2}$/i.test(value)) {
    try {
      const name = new Intl.DisplayNames([intlLocale(locale)], { type: "region" }).of(
        value.toUpperCase()
      );
      if (name && name.toUpperCase() !== value.toUpperCase()) return name;
    } catch {
      return value;
    }
  }
  return value;
}

export function locationLine(city, country, locale = "en") {
  return [typeof city === "string" ? city.trim() : "", countryLabel(country, locale)]
    .filter(Boolean)
    .join(locale === "ar" ? "، " : ", ");
}

export function isPastDeadline(iso, now = new Date()) {
  if (!iso) return false;
  const deadline = new Date(iso);
  if (Number.isNaN(deadline.getTime())) return false;
  return now > deadline;
}

export function formatDeadline(iso, locale = "en") {
  if (!iso) return "";
  const deadline = new Date(iso);
  if (Number.isNaN(deadline.getTime())) return "";
  return deadline.toLocaleDateString(intlLocale(locale), {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Admin media fields are path-only. Leave absolute URLs alone. */
export function absoluteAdminUrl(path) {
  if (typeof path !== "string" || !path.trim()) return null;
  const value = path.trim();
  if (/^https?:\/\//i.test(value)) return value;
  if (!value.startsWith("/")) return null;
  return `${ADMIN_PUBLIC_BASE_URL}${value}`;
}

function optionLabel(t, group, value) {
  if (typeof value !== "string" || !value) return "";
  const key = `${group}.${value}`;
  return t.has(key) ? t(key) : value.replaceAll("_", " ");
}

function fieldLabel(t, key) {
  return t.has(`fields.${key}`) ? t(`fields.${key}`) : key;
}

function rule(fields, key, t) {
  const spec = fields?.[key];
  return {
    key,
    label: fieldLabel(t, key),
    required: Boolean(spec?.required),
    kind:
      key === "email"
        ? "email"
        : key === "coverLetter"
          ? "textarea"
          : key === "workAuthorization"
            ? "radio"
            : key === "availability"
              ? "date"
              : "text",
    maxLength:
      key === "addressStreet" ? 500 : key === "addressZip" ? 64 : ADDRESS_SET.has(key) ? 200 : undefined,
    autoComplete:
      key === "email"
        ? "email"
        : key === "addressCountry"
          ? "country-name"
          : key === "addressCity"
            ? "address-level2"
            : key === "addressZip"
              ? "postal-code"
              : key === "addressStreet" ||
                  key === "addressArea" ||
                  key === "addressBuilding" ||
                  key === "addressVilla"
                ? "address-line1"
                : undefined,
  };
}

/**
 * Ordered apply controls from the job API formConfig.
 * Address keys collapse into one group. Disabled keys are omitted.
 * @param {{ fields?: Record<string, { enabled?: boolean, required?: boolean }> } | null | undefined} formConfig
 */
export function applyFields(formConfig, t) {
  const fields = formConfig?.fields ?? {};
  const enabled = (key) => Boolean(fields[key]?.enabled);
  const list = [];

  for (const key of FIELD_KEYS) {
    if (ADDRESS_SET.has(key)) {
      if (key !== "addressCountry") continue;
      const addressFields = ADDRESS_KEYS.filter(enabled).map((addressKey) =>
        rule(fields, addressKey, t)
      );
      if (addressFields.length > 0) {
        list.push({ key: "address", kind: "address", label: t("fields.address"), fields: addressFields });
      }
      continue;
    }
    if (!enabled(key)) continue;
    list.push(rule(fields, key, t));
  }

  return list;
}

function labeledList(values, t, group) {
  if (!Array.isArray(values) || values.length === 0) return "";
  return values.map((value) => optionLabel(t, group, value)).filter(Boolean).join(", ");
}

/** Facts in the admin public page order. Salary only when the job says to show it. */
export function jobFacts(job, now = new Date(), t, locale = "en") {
  const facts = [];
  const employment = labeledList(job?.employmentTypes, t, "employment");
  if (employment) {
    facts.push({ key: "employment", label: t("facts.employment"), value: employment });
  }

  const work = labeledList(job?.workModels, t, "workModel");
  if (work) facts.push({ key: "work", label: t("facts.work"), value: work });

  const salary = localeText(job?.salaryTextTranslations, job?.salaryText, locale);
  if (job?.showSalary && salary) {
    facts.push({ key: "salary", label: t("facts.salary"), value: salary });
  }

  const deadline = formatDeadline(job?.applicationDeadline, locale);
  if (deadline) {
    facts.push({
      key: "deadline",
      label: isPastDeadline(job.applicationDeadline, now)
        ? t("facts.closedOn")
        : t("facts.appliesUntil"),
      value: deadline,
    });
  }

  return facts;
}

const SECTION_FIELDS = [
  ["about", "description"],
  ["responsibilities", "responsibilities"],
  ["requirements", "requirements"],
  ["benefits", "benefits"],
];

/** Reading sections in the admin public page order. Empty copy is skipped. */
export function jobSections(job, t, locale = "en") {
  const sections = [];
  const summary = localeText(job?.summaryTranslations, job?.summary, locale);
  if (summary) sections.push({ key: "summary", body: summary });

  for (const [key, field] of SECTION_FIELDS) {
    const body = localeText(job?.[`${field}Translations`], job?.[field], locale);
    if (body) sections.push({ key, heading: t(`sections.${key}`), body });
  }

  if (job?.showScheduleOnPublic) {
    const schedule = localeText(
      job?.scheduleSummaryTranslations,
      job?.scheduleSummary,
      locale
    );
    if (schedule) {
      sections.push({ key: "schedule", heading: t("sections.schedule"), body: schedule });
    }
  }

  return sections;
}

function friendlyFieldError(key, message, screeningQuestions, t) {
  const size = MAX_APPLY_FILE_LABEL;
  if (key === "consent") return t("errors.consent");
  if (key === "resume" || key === "extraPdf") {
    if (/too large/i.test(message)) return t("errors.tooLarge", { size });
    if (/pdf/i.test(message)) return t("errors.notPdf", { size });
  }
  if (key.startsWith("screening_")) {
    const question = screeningQuestions.find((item) => `screening_${item.id}` === key);
    return t("errors.required", { field: question?.label || t("errors.thisQuestion") });
  }
  if (t.has(`fields.${key}`)) return t("errors.required", { field: t(`fields.${key}`) });
  return message || t("errors.checkField");
}

/**
 * @param {object | null | undefined} body
 * @param {Array<{ id: string, label: string }>} screeningQuestions
 * @param {*} t "Careers" translator
 */
export function mapApplyErrors(body, screeningQuestions, t) {
  const raw = body?.details?.fieldErrors;
  const fields = {};
  if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw)) {
      const message = Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "");
      fields[key] = friendlyFieldError(key, message, screeningQuestions ?? [], t);
    }
  }
  const summary =
    (typeof body?.message === "string" && body.message.trim()) ||
    (Object.keys(fields).length > 0 ? t("errors.checkForm") : t("errors.submitFailed"));
  return { summary, fields };
}

async function errorFromResponse(res, fallback) {
  let message = fallback;
  try {
    const body = await res.json();
    if (body?.message) message = body.message;
  } catch {
    // Non-JSON body; keep the fallback.
  }
  const error = new Error(message);
  error.status = res.status;
  return error;
}

function mapCard(job, now, t, locale) {
  return {
    id: job.id,
    publicSlug: job.publicSlug,
    title:
      localeText(job.publicTitleTranslations, job.publicTitle, locale) || t("job.openRole"),
    location: locationLine(job.locationCity, job.locationCountry, locale),
    applicationDeadline: job.applicationDeadline ?? null,
    deadlineLabel: formatDeadline(job.applicationDeadline, locale),
    professionImageUrl: absoluteAdminUrl(job.professionImageUrl),
    closed: isPastDeadline(job.applicationDeadline, now),
  };
}

/** @param {{ t: *, locale?: string, now?: Date }} options */
export async function getCareersBoard({ t, locale = "en", now = new Date() }) {
  const res = await fetch(
    `${ADMIN_PUBLIC_BASE_URL}/api/public/careers/company/${encodeURIComponent(BUSINESS_SLUG)}`,
    { cache: "no-store" }
  );
  if (!res.ok) {
    throw await errorFromResponse(res, "Could not load careers. Try again later.");
  }
  const data = await res.json();
  return {
    businessName: typeof data.businessName === "string" ? data.businessName : "",
    jobs: Array.isArray(data.jobs) ? data.jobs.map((job) => mapCard(job, now, t, locale)) : [],
  };
}

function screeningQuestions(formConfig) {
  if (!Array.isArray(formConfig?.screeningQuestions)) return [];
  return formConfig.screeningQuestions
    .filter((question) => question && question.id && question.label)
    .slice(0, 20)
    .map((question) => ({
      id: String(question.id),
      label: String(question.label),
      required: Boolean(question.required),
    }));
}

async function fetchPublicJobBody(slug) {
  if (!isPublicJobSlug(slug)) return null;
  const res = await fetch(
    `${ADMIN_PUBLIC_BASE_URL}/api/public/jobs/${encodeURIComponent(slug)}`,
    { cache: "no-store" }
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    throw await errorFromResponse(res, "Could not load the job. Try again later.");
  }
  return res.json();
}

/** Title and summary only. No clock, so job metadata can prerender. */
export async function getPublicJobMeta(slug, t, locale = "en") {
  const job = await fetchPublicJobBody(slug);
  if (!job) return null;
  return {
    title:
      localeText(job.publicTitleTranslations, job.publicTitle, locale) || t("job.openRole"),
    publicSlug: job.publicSlug || slug,
    summary: localeText(job.summaryTranslations, job.summary, locale),
  };
}

export async function getPublicJob(slug, t, locale = "en") {
  const job = await fetchPublicJobBody(slug);
  if (!job) return null;
  // After the job request. The page awaits connection() before calling this.
  const now = new Date();
  const formConfig = job.formConfig ?? {};
  return {
    id: job.id,
    publicSlug: job.publicSlug || slug,
    title:
      localeText(job.publicTitleTranslations, job.publicTitle, locale) || t("job.openRole"),
    businessName: typeof job.businessName === "string" ? job.businessName : "",
    location: locationLine(job.locationCity, job.locationCountry, locale),
    professionImageUrl: absoluteAdminUrl(job.professionImageUrl),
    closed: isPastDeadline(job.applicationDeadline, now),
    facts: jobFacts(job, now, t, locale),
    sections: jobSections(job, t, locale),
    apply: {
      fields: applyFields(formConfig, t),
      screeningQuestions: screeningQuestions(formConfig),
      requireResume: formConfig.requireResume === true,
      allowExtraPdf: formConfig.allowExtraPdf === true,
    },
  };
}
