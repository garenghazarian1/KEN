import { expect, test } from "@playwright/test";

test("phone Services opens a lookbook sheet", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");

  const accept = page.getByRole("button", { name: "Accept all cookies" });
  if (await accept.isVisible().catch(() => false)) await accept.click();

  await page.getByRole("button", { name: "Services" }).click();

  const dialog = page.getByRole("dialog", { name: "Browse services" });
  await expect(dialog).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Services" }).click();
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Go back" })).toHaveCount(0);
  await expect(dialog.getByRole("heading", { name: "Services" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "View services" })).toBeVisible();

  const categories = dialog.getByRole("list", { name: "Service categories" });
  await expect(categories).toBeVisible();
  const firstCategory = categories.getByRole("button").first();
  await expect(firstCategory).toHaveAttribute("aria-current", "true");

  const subList = dialog.getByRole("list", { name: "Subcategories" });
  const firstSub = subList.getByRole("button").first();
  await expect(firstSub).toHaveAttribute("aria-expanded", "true");
  await expect(dialog.getByRole("link", { name: "View all" }).first()).toBeVisible();
  const secondSub = subList.getByRole("button").nth(1);
  await secondSub.click();
  await expect(secondSub).toHaveAttribute("aria-expanded", "true");
  await expect(firstSub).toHaveAttribute("aria-expanded", "false");
  await expect(dialog.getByText(/AED/)).toHaveCount(0);
  await expect(page).toHaveURL(/\/en$/);

  const serviceLink = subList
    .locator('li:has(> button[aria-expanded="true"]) a[href*="service="]')
    .first();
  await expect(serviceLink).toBeVisible();
  const serviceName = (await serviceLink.textContent()).trim();
  await serviceLink.click();
  await expect(page).toHaveURL(/[?&]service=/);
  const opened = page.getByRole("button", { name: serviceName, exact: true });
  await expect(opened).toHaveAttribute("aria-expanded", "true");
  await expect(opened).toBeInViewport();
});

test("Arabic Services menu is in Arabic and Escape returns focus even when opened early", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 850 });
  // Click before the menu code arrives: the placeholder button is swapped for the real menu.
  await page.goto("/ar", { waitUntil: "load" });
  await page.route("**/_next/static/chunks/**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
  const trigger = page.getByRole("button", { name: "الخدمات", exact: true });
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "تصفّح الخدمات" });
  await expect(dialog).toBeVisible({ timeout: 20_000 });
  await expect(dialog.getByRole("link", { name: "عرض الخدمات", exact: true })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "View services" })).toHaveCount(0);
  await expect(dialog.getByRole("link", { name: "View all" })).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("desktop Services opened with the keyboard moves focus inside, a click does not", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 850 });
  await page.goto("/en", { waitUntil: "load" });
  const accept = page.getByRole("button", { name: "Accept all cookies" });
  if (await accept.isVisible().catch(() => false)) await accept.click();

  const trigger = page.getByRole("button", { name: "Services", exact: true });
  const dialog = page.getByRole("dialog", { name: "Browse services" });
  const categories = dialog.getByRole("list", { name: "Service categories" });

  // Mouse: the panel opens, focus stays where it was.
  await trigger.click();
  await expect(categories).toBeVisible({ timeout: 20_000 });
  await expect(categories.locator('button[aria-current="true"]')).not.toBeFocused();
  await trigger.click();
  await expect(dialog).toBeHidden();

  // Keyboard: focus goes to the active category, Escape brings it back.
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(categories.locator('button[aria-current="true"]')).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("desktop Services opens a lookbook panel", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");

  const accept = page.getByRole("button", { name: "Accept all cookies" });
  if (await accept.isVisible().catch(() => false)) await accept.click();

  await page.getByRole("button", { name: "Services" }).click();

  const dialog = page.getByRole("dialog", { name: "Browse services" });
  await expect(dialog).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Services" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Services" }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("list", { name: "Service categories" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "View services" })).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Services" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Go back" })).toHaveCount(0);
  await expect(page).toHaveURL(/\/en$/);

  const serviceLink = dialog.locator('a[href*="service="]').first();
  await expect(serviceLink).toBeVisible();
  const serviceName = (await serviceLink.textContent()).trim();
  await serviceLink.click();
  await expect(page).toHaveURL(/[?&]service=/);
  const pressed = page.locator('button[aria-pressed="true"]');
  await expect(pressed).toHaveCount(1);
  await expect(pressed).toContainText(serviceName);
  await expect(pressed).toBeInViewport();
});
