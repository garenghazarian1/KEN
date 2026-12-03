import ClientMessages from "@/i18n/ClientMessages";
import TestErrorClient from "./TestErrorClient";

export default function TestErrorPage() {
  return (
    <ClientMessages namespaces={["TestErrorPage"]}>
      <TestErrorClient />
    </ClientMessages>
  );
}
