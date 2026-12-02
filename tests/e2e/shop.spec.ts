import { expect, test } from "@playwright/test";

// Smoke test for SC-001: product → cart → checkout. Needs a seeded database (npm run db:seed).
// It stops at the checkout form, so AzamPay is never called.

test("shopper can go from product page to checkout", async ({ page }) => {
  await page.goto("/en/shop");
  await page.locator('a[href^="/en/shop/"]').first().click();
  await expect(page).toHaveURL(/\/en\/shop\/[^/]+$/);

  const add = page.getByRole("button", { name: "Add to cart" });
  await expect(add).toBeEnabled();
  await add.click();
  await expect(page.getByRole("status")).toContainText("Added to cart");

  await page.goto("/en/cart");
  await page.getByRole("link", { name: "Go to checkout" }).click();
  await expect(page).toHaveURL(/\/en\/checkout$/);
  await expect(page.getByLabel("Full name")).toBeVisible();
});

test("cart survives a reload", async ({ page }) => {
  await page.goto("/en/shop");
  await page.locator('a[href^="/en/shop/"]').first().click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.goto("/en/cart");
  await page.reload();
  await expect(page.getByRole("link", { name: "Go to checkout" })).toBeVisible();
});

test("language switcher moves to Kiswahili", async ({ page }) => {
  await page.goto("/en/about");
  await page.locator('a[lang="sw"]:visible').first().click();
  await expect(page).toHaveURL(/\/sw\/about$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "sw");
});
