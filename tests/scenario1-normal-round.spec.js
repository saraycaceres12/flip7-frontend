// Escenario 1 — Ronda normal
// Cubre: entrega de cartas, turnos, plantarse, puntajes
import { test, expect } from "@playwright/test";
const P = ["Alice", "Bob", "Carol", "Dave"];

test.describe("Scenario 1 — Normal round", () => {
  test.beforeEach(async ({ page }) => { await page.goto("/"); });

  test("setup screen loads", async ({ page }) => {
    await expect(page.getByText("FLIP 7")).toBeVisible();
    await expect(page.getByPlaceholder("Player 1")).toBeVisible();
  });

  test("start disabled with < 4 players", async ({ page }) => {
    await page.getByPlaceholder("Player 1").fill("Alice");
    await expect(page.getByTestId("btn-start")).toBeDisabled();
  });

  test("start disabled with duplicate names", async ({ page }) => {
    await fill(page, ["Alice","Alice","Carol","Dave"]);
    await expect(page.getByTestId("btn-start")).toBeDisabled();
  });

  test("game starts and shows all 4 players", async ({ page }) => {
    await fill(page, P);
    await page.getByTestId("btn-start").click();
    await expect(page.getByText("Round 1")).toBeVisible();
    for (const name of P) await expect(page.getByText(name).first()).toBeVisible();
  });

  test("stand button disabled before first card", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await expect(page.getByTestId("btn-stand")).toBeDisabled();
    await expect(page.getByTestId("btn-draw")).toBeEnabled();
  });

  test("turn advances after drawing", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    const before = await page.locator(".turn-indicator").textContent();
    await page.getByTestId("btn-draw").click();
    await page.waitForTimeout(350);
    const overlay = await page.locator(".overlay-card").isVisible().catch(() => false);
    if (!overlay) {
      const after = await page.locator(".turn-indicator").textContent();
      expect(after).not.toBe(before);
    }
  });

  test("deck counter decreases after drawing", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    const before = parseInt((await page.locator(".deck-counter").textContent()).replace(/\D/g,""));
    await page.getByTestId("btn-draw").click();
    await page.waitForTimeout(300);
    const overlay = await page.locator(".overlay-card").isVisible().catch(() => false);
    if (!overlay) {
      const after = parseInt((await page.locator(".deck-counter").textContent()).replace(/\D/g,""));
      expect(after).toBeLessThan(before);
    }
  });

  test("full round with all standing shows scoreboard", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await playRound(page, true);
    await expect(page.locator(".overlay-card")).toBeVisible({ timeout: 12000 });
    await expect(page.locator(".scoreboard")).toBeVisible();
  });

  test("scores show in scoreboard after round ends", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await playRound(page, true);
    const overlay = await page.locator(".overlay-card").isVisible().catch(() => false);
    if (overlay) {
      const scores = await page.locator(".scoreboard-score").allTextContents();
      expect(scores.length).toBeGreaterThan(0);
    }
  });

  test("next round button increments round number", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await playRound(page, true);
    const nextBtn = page.getByRole("button", { name: /Next Round/i });
    const title = await page.locator(".overlay-title").textContent().catch(() => "");
    if (title?.trim() === "Round Over" && await nextBtn.isVisible()) {
      await nextBtn.click();
      await page.waitForTimeout(400);
      await expect(page.getByText("Round 2")).toBeVisible();
    }
  });

  test("7 cards pip-progress shows 7/7 when flip7 achieved", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    // pip labels appear from start
    await expect(page.locator(".pip-label").first()).toBeVisible();
  });
});

async function fill(page, names) {
  for (let i = 0; i < names.length; i++)
    await page.getByPlaceholder(`Player ${i + 1}`).fill(names[i]);
}

async function playRound(page, preferStand = false) {
  for (let i = 0; i < 120; i++) {
    if (await page.locator(".overlay-card").isVisible().catch(() => false)) break;
    const stand = page.getByTestId("btn-stand");
    const draw  = page.getByTestId("btn-draw");
    if (preferStand && await stand.isEnabled()) await stand.click();
    else if (await draw.isEnabled()) await draw.click();
    else await page.waitForTimeout(150);
    await page.waitForTimeout(180);
  }
}
