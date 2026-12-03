import { timingSafeEqual } from "node:crypto";

/** Shortest secret the admin accepts. */
const MIN_SECRET_LENGTH = 16;

/** True when the header value matches the configured secret (constant-time compare). */
export function isRevalidateSecret(given, secret) {
  if (typeof secret !== "string" || secret.length < MIN_SECRET_LENGTH) return false;
  if (typeof given !== "string" || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The admin ping body: `{ type: "blog", slug, locales }`. Only the type matters here. */
export function isBlogPing(body) {
  return body !== null && typeof body === "object" && body.type === "blog";
}
