import ClientMessages from "@/i18n/ClientMessages";
import TestLoadingClient from "./TestLoadingClient";

export default function TestLoadingPage() {
  return (
    <ClientMessages namespaces={["TestLoadingPage", "LoadingSkeleton"]}>
      <TestLoadingClient />
    </ClientMessages>
  );
}
