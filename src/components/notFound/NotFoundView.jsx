import styles from "./NotFound.module.css";

/**
 * The 404 layout. `homeLink` is the link element, so the locale pages can use
 * the i18n Link and the global 404 (no locale) a plain anchor.
 * @param {{ copy: { title: string, description: string }, homeLink: import("react").ReactNode }} props
 */
export default function NotFoundView({ copy, homeLink }) {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.header}>404</h1>
        <p className={styles.subHeader}>{copy.title}</p>
        <p className={styles.description}>{copy.description}</p>
        {homeLink}
      </div>
    </div>
  );
}
