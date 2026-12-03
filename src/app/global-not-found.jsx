import { inter, lora } from "@/app/ui/fonts";
import NotFoundView from "@/components/notFound/NotFoundView";
import styles from "@/components/notFound/NotFound.module.css";
import en from "@/components/notFound/messages/en.json";
import { localizedPath } from "@/i18n/metadata";
import { DEFAULT_LOCALE } from "@/i18n/routing";
import "./globals.css";

/**
 * Paths outside /en and /ar that the proxy does not redirect (for example a
 * missing file with a dot) render this page. It has no locale, so it is English.
 */
const copy = en.NotFound;

export const metadata = {
  title: copy.metaTitle,
};

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className={`${inter.variable} ${lora.variable}`}>
      <body>
        <NotFoundView
          copy={copy}
          homeLink={
            <a href={localizedPath(DEFAULT_LOCALE, "/")} className={styles.linkButton}>
              {copy.home}
            </a>
          }
        />
      </body>
    </html>
  );
}
