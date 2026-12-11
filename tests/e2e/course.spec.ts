import { expect, test } from "@playwright/test";

test("read a lesson, practise with right and wrong answers, see corrections", async ({ page }) => {
  await page.goto("/cours");
  await page.locator('a[href="/cours/lecon-01"]').click();
  await expect(page.getByRole("heading", { level: 1, name: /Leçon 1 : Présentation/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Objectifs/ })).toBeVisible();

  await page
    .getByRole("link", { name: /S'entraîner/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: /Exercice 1 \// })).toBeVisible();

  // Skip to the first typed-answer exercise.
  const input = page.getByPlaceholder("En kana ou en romaji").first();
  for (let i = 0; i < 30 && (await input.count()) === 0; i++) await page.getByRole("button", { name: "Passer" }).click();
  await input.fill("zzz");
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.getByRole("status")).toContainText(/Incorrect|non reconnue/);
  await expect(page.getByRole("status")).toContainText("Réponse attendue");

  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.getByRole("status")).toHaveCount(0);
});

test("exam is reachable directly, hides corrections until the end, then links to notions", async ({ page }) => {
  await page.goto("/cours/lecon-02/examen");
  await page.getByRole("button", { name: "Commencer l'examen" }).click();
  let guard = 0;
  while ((await page.getByRole("button", { name: "Question suivante" }).count()) > 0 && guard++ < 12) {
    await expect(page.getByText("Réponse attendue")).toHaveCount(0);
    await expect(page.getByRole("status")).toHaveCount(0);
    await page.getByRole("button", { name: "Question suivante" }).click();
  }
  await page.getByRole("button", { name: "Terminer et voir la correction" }).click();
  await expect(page.getByRole("heading", { name: /Résultat : \d+ %/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Recommencer" })).toBeVisible();
  const notion = page.locator("text=Notions à revoir").locator("..").getByRole("link").first();
  await notion.click();
  await expect(page).toHaveURL(/\/cours\/lecon-02#/);
});

test("progress persists after reload", async ({ page }) => {
  await page.goto("/cours/salutations/exercices");
  const radio = page.getByRole("radio").first();
  if (await radio.count()) {
    await radio.check();
  } else {
    await page.getByRole("textbox").first().fill("konnichiwa");
  }
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Déjà tenté 1 fois/)).toBeVisible();
  await page.goto("/progression");
  await expect(page.getByText(/Dernière activité/)).toBeVisible();
});
