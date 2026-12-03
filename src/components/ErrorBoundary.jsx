"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import styles from "./ErrorBoundary.module.css";

function ErrorFallback({ error, errorInfo, onReset }) {
  const t = useTranslations("ErrorBoundary");
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>{t("title")}</h1>
        <p className={styles.message}>{t("message")}</p>

        {process.env.NODE_ENV === "development" && error && (
          <details className={styles.details}>
            <summary className={styles.summary}>{t("details")}</summary>
            <pre className={styles.errorText}>
              {error.toString()}
              {errorInfo?.componentStack}
            </pre>
          </details>
        )}

        <div className={styles.actions}>
          <button onClick={onReset} className={styles.button}>
            {t("retry")}
          </button>
          <Link href="/" className={styles.link}>
            {t("home")}
          </Link>
        </div>
      </div>
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error to console in development
    if (process.env.NODE_ENV === "development") {
      console.error("ErrorBoundary caught an error:", error, errorInfo);
    }

    // You can also log the error to an error reporting service here
    // Example: logErrorToService(error, errorInfo);

    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          onReset={this.handleReset}
        />
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
