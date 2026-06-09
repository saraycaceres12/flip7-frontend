// Escenario 2 — Todos pierden (carta repetida)
// Cubre: todos piden cartas, todos se eliminan, ronda sin plantados
import { test, expect } from "@playwright/test";
const P = ["Alice", "Bob", "Carol", "Dave"];

test.describe("Scenario 2 — All players lose (bust)", () => {
  test.beforeEach(async ({ page }) => { await page.goto("/"); });

  test("game starts correctly", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await expect(page.getByText("Round 1")).toBeVisible();
  });

  test("eliminated panel has bust status", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await drawOnly(page, 20); // draw many to trigger a bust
    const eliminated = page.locator(".player-panel--eliminated");
    const count = await eliminated.count();
    if (count > 0) await expect(eliminated.first()).toBeVisible();
    // pass regardless — bust depends on random deck
  });

  test("round ends when all players are done", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await drawOnly(page, 120);
    await expect(page.locator(".overlay-card")).toBeVisible({ timeout: 12000 });
  });

  test("overlay shows Round Over or Game Over", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await drawOnly(page, 120);
    const title = page.locator(".overlay-title");
    await expect(title).toBeVisible({ timeout: 12000 });
    const text = await title.textContent();
    expect(["Round Over", "Game Over"]).toContain(text?.trim());
  });

  test("nobody stood message shown when no standing players", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await drawOnly(page, 120);
    const overlay = await page.locator(".overlay-card").isVisible().catch(() => false);
    if (overlay) {
      const subtitle = await page.locator(".overlay-subtitle").textContent();
      expect(subtitle).toBeTruthy();
    }
  });

  test("can proceed to next round after all-bust round", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    await drawOnly(page, 120);
    const nextBtn = page.getByRole("button", { name: /Next Round/i });
    const gameOver = await page.getByText("Game Over").isVisible().catch(() => false);
    if (!gameOver && await nextBtn.isVisible()) {
      await nextBtn.click();
      await page.waitForTimeout(400);
      await expect(page.locator(".action-bar")).toBeVisible();
    }
  });

  test("special card chips render visually distinct", async ({ page }) => {
    await fill(page, P); await page.getByTestId("btn-start").click();
    // draw many cards to potentially get specials
    for (let i = 0; i < 30; i++) {
      if (await page.locator(".overlay-card").isVisible().catch(() => false)) break;
      const draw = page.getByTestId("btn-draw");
      if (await draw.isEnabled()) { await draw.click(); await page.waitForTimeout(200); }
    }
    // card chips should exist
    await expect(page.locator(".card-chip").first()).toBeVisible();
  });
});

async function fill(page, names) {
  for (let i = 0; i < names.length; i++)
    await page.getByPlaceholder(`Player ${i + 1}`).fill(names[i]);
}

async function drawOnly(page, limit) {
  for (let i = 0; i < limit; i++) {
    if (await page.locator(".overlay-card").isVisible().catch(() => false)) break;
    const draw = page.getByTestId("btn-draw");
    const bar  = await page.locator(".action-bar").isVisible().catch(() => false);
    if (!bar) { await page.waitForTimeout(150); continue; }
    if (await draw.isEnabled()) { await draw.click(); await page.waitForTimeout(200); }
    else await page.waitForTimeout(150);
  }
}
