import { expect, type Page, test } from "@playwright/test";

async function drawStroke(page: Page, from: [number, number], to: [number, number]) {
  await page.locator("canvas").scrollIntoViewIfNeeded();
  const box = (await page.locator("canvas").boundingBox())!;
  const x = (f: number) => box.x + box.width * f;
  const y = (f: number) => box.y + box.height * f;
  await page.mouse.move(x(from[0]), y(from[1]));
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(x(from[0] + ((to[0] - from[0]) * i) / 10), y(from[1] + ((to[1] - from[1]) * i) / 10));
  await page.mouse.up();
}

for (const script of ["hiragana", "katakana"] as const) {
  test(`trace a ${script} and get an approximate score`, async ({ page }) => {
    await page.goto(`/kana/${script}/ecriture`);
    await page.getByRole("button", { name: "Commencer" }).click();
    await expect(page.locator("canvas")).toBeVisible();
    await page.locator("canvas").scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await drawStroke(page, [0.2, 0.3], [0.8, 0.3]);
    await drawStroke(page, [0.5, 0.15], [0.5, 0.85]);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
    await page.getByRole("button", { name: "Annuler le dernier trait" }).click();
    await drawStroke(page, [0.5, 0.15], [0.5, 0.85]);
    await page.getByRole("button", { name: "Valider" }).click();
    await expect(page.getByText("/100")).toBeVisible();
    await expect(page.getByText(/compare approximativement/)).toBeVisible();
  });
}

test("katakana reading QCM with immediate correction", async ({ page }) => {
  await page.goto("/kana/katakana/lecture");
  await page.getByText("QCM kana → romaji").click();
  await page.getByRole("button", { name: "Commencer" }).click();
  await expect(page.getByText("Comment se lit ce kana ?")).toBeVisible();
  await page.locator("ul.grid button").first().click();
  await expect(page.getByText(/se lit « /)).toBeVisible();
  await page.getByRole("button", { name: /Question suivante|Voir le résultat/ }).click();
});

test("hiragana word reading uses studied kana only", async ({ page }) => {
  await page.goto("/kana/hiragana/lecture");
  await page.getByText("Mots", { exact: true }).click();
  await expect(page.getByText(/Aucun mot|mots? disponibles?/)).toBeVisible();
});

test("old routes redirect", async ({ page }) => {
  await page.goto("/hiragana/calligraphie");
  await expect(page).toHaveURL(/\/kana\/hiragana\/ecriture$/);
});
