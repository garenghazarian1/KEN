"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

/**
 * Separate component that throws an error - must be outside the main component
 * for ErrorBoundary to catch it properly
 */
function ErrorComponent({ shouldThrow }) {
  if (shouldThrow) {
    throw new Error(
      "Test error: This is a test error to verify ErrorBoundary is working!"
    );
  }
  return null;
}

const strong = (chunks) => <strong>{chunks}</strong>;
const kbd = (chunks) => <kbd>{chunks}</kbd>;
const code = (chunks) => <code>{chunks}</code>;

/**
 * Test page to verify ErrorBoundary is working
 *
 * This page allows you to test the ErrorBoundary component
 * by triggering different types of errors.
 *
 * Access at: /test-error
 *
 * Note: In development mode, Next.js shows its own error overlay.
 * The ErrorBoundary will work in production. To see it in dev mode,
 * you may need to dismiss the Next.js overlay.
 */
export default function TestErrorClient() {
  const t = useTranslations("TestErrorPage");
  const [shouldThrow, setShouldThrow] = useState(false);

  return (
    <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1>{t("heading")}</h1>
      <p style={{ marginTop: "1rem", marginBottom: "2rem" }}>{t("intro")}</p>

      <div style={{ marginBottom: "2rem" }}>
        <button
          onClick={() => setShouldThrow(true)}
          style={{
            padding: "0.75rem 1.5rem",
            backgroundColor: "#ae8b77",
            color: "white",
            border: "none",
            borderRadius: "0.5rem",
            cursor: "pointer",
            fontSize: "1rem",
            fontWeight: "500",
          }}
        >
          {t("button")}
        </button>
      </div>

      <div
        style={{
          padding: "1rem",
          backgroundColor: "#f5ebe2",
          borderRadius: "0.5rem",
          marginTop: "2rem",
        }}
      >
        <h2 style={{ marginBottom: "0.5rem" }}>{t("instructionsTitle")}</h2>
        <ol style={{ paddingInlineStart: "1.5rem", lineHeight: "1.8" }}>
          <li>{t("steps.click")}</li>
          <li>
            {t.rich("steps.devOverlay", { strong })}
            <br />
            {t.rich("steps.devDismiss", { strong, kbd })}
          </li>
          <li>{t.rich("steps.production", { strong, code })}</li>
          <li>{t("steps.retry")}</li>
          <li>{t("steps.home")}</li>
        </ol>

        <div
          style={{
            marginTop: "1rem",
            padding: "0.75rem",
            backgroundColor: "#ffe9da",
            borderRadius: "0.5rem",
            fontSize: "0.9rem",
          }}
        >
          {t.rich("tip", { strong })}
        </div>
      </div>

      {/* This component will throw an error when shouldThrow is true */}
      <ErrorComponent shouldThrow={shouldThrow} />
    </div>
  );
}
