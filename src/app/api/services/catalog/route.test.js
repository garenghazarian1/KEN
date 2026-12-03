import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal()),
  connection: vi.fn(async () => {}),
}));

vi.mock("@/lib/business/serviceCatalog", () => ({
  getServiceCatalog: vi.fn(async () => ({ services: [] })),
  buildServiceSections: vi.fn(() => []),
}));

import { GET } from "@/app/api/services/catalog/route";
import { getServiceCatalog } from "@/lib/business/serviceCatalog";

const call = (query = "") =>
  GET(new Request(`http://localhost/api/services/catalog${query}`));

describe("GET /api/services/catalog", () => {
  afterEach(() => vi.clearAllMocks());

  it("passes ar through", async () => {
    await call("?locale=ar");
    expect(getServiceCatalog).toHaveBeenCalledWith("ar");
  });

  it("uses English when locale is missing or unknown", async () => {
    await call();
    await call("?locale=fr");
    await call("?locale=../../x");
    expect(getServiceCatalog.mock.calls).toEqual([["en"], ["en"], ["en"]]);
  });
});
