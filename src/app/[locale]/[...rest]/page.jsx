import { notFound } from "next/navigation";

// This page always 404s, so the dev-only instant-navigation check can never render it.
export const instant = false;

/** Unknown paths inside /en or /ar show the translated 404 page. */
export default function CatchAllNotFound() {
  notFound();
}
