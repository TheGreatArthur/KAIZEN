import { expect, test } from "@playwright/test";

const WIDTHS = [320, 375, 390, 430, 768, 1024, 1440];
const PAGES = [
  "/",
  "/cours",
  "/cours/lecon-06",
  "/cours/lecon-08/exercices",
  "/cours/lecon-04/examen",
  "/kana/hiragana",
  "/kana/katakana/ecriture",
  "/revisions",
  "/progression",
  "/parametres",
];

test.describe("no horizontal scroll", () => {
  test.skip(({ isMobile }) => isMobile, "widths are set explicitly");
  for (const width of WIDTHS) {
    test(`${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const url of PAGES) {
        await page.goto(url);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, url).toBeLessThanOrEqual(0);
      }
    });
  }
});

test("mobile bottom navigation is visible on phones", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Navigation mobile" });
  await expect(nav).toBeVisible();
  await nav.getByRole("link", { name: /Kana/ }).click();
  await expect(page).toHaveURL(/\/kana$/);
});

test("settings: export button and reset asks for confirmation", async ({ page }) => {
  await page.goto("/parametres");
  await expect(page.getByRole("button", { name: "Exporter (JSON)" })).toBeVisible();
  await page.getByRole("button", { name: /Réinitialiser/ }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Annuler" }).click();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});
