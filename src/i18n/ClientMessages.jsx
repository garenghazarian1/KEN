import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { messagesFor, pickMessages, SHELL_NAMESPACES } from "./messages";

/**
 * Sends only the named namespaces (plus the shell chrome) to the browser.
 * A nested provider replaces the parent's messages, so the shell is always
 * included to keep the bars and press links inside this subtree translated.
 * `messages` must be passed: without it next-intl would send every message.
 */
export default async function ClientMessages({ namespaces = [], children }) {
  const locale = await getLocale();
  const messages = pickMessages(messagesFor(locale), [
    ...SHELL_NAMESPACES,
    ...namespaces,
  ]);
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
