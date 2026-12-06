import { expect, test, type Page } from "@playwright/test";

/**
 * Real-Browser Tri-Mode Smoke Suite against the actual static Pages export (`apps/web/out`)
 * using the real `published-review-dataset.json` (203+ spots, 1,048+ claims).
 *
 * Prevents structural regressions like the STRATUM Canvas-hijack bug from ever reaching
 * GitHub Pages again, even when unit tests pass.
 */
async function stubExternalMapTiles(page: Page) {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => {
    const url = route.request().url();
    if (url.includes("tile.openstreetmap.org") || url.includes("cyberjapandata.gsi.go.jp")) {
      // Return a tiny 1x1 transparent PNG so MapLibre never logs tile network errors
      const emptyPng = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "base64",
      );
      return route.fulfill({ status: 200, contentType: "image/png", body: emptyPng });
    }
    return route.abort();
  });
}

test.describe("Pages Static Export — Tri-Mode Real-Browser Smoke (OVERVIEW / STRATUM / LENS)", () => {
  test("renders OVERVIEW, STRATUM (full DOM aura/badges + 0-layer dimming), and LENS without page errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });

    await stubExternalMapTiles(page);
    await page.goto("./review", { waitUntil: "domcontentloaded" });

    // Wait for MapLibre shell & mode tabs to mount
    const stratumTab = page.getByRole("tab", { name: /STRATUM/ });
    const lensTab = page.getByRole("tab", { name: /LENS/ });
    await expect(stratumTab).toBeVisible({ timeout: 20_000 });
    await expect(lensTab).toBeVisible();

    // -------------------------------------------------------------------------
    // 1. INITIAL STRATUM MODE: ZERO Canvas hijack — all visited spots render as rich DOM markers
    // -------------------------------------------------------------------------
    await expect(page.locator("main[data-mode='stratum']")).toBeVisible();

    // All visited spots (~203) must remain in DOM in STRATUM mode
    await expect
      .poll(async () => page.locator('button[data-kind="visited"]').count(), { timeout: 15_000 })
      .toBeGreaterThanOrEqual(150);

    // Multi-stratum sanctuaries (2..5層) must render with their floating "N層" badges
    const multiStratumBadges = page.locator(
      'button[data-kind="visited"][data-stratum-count="2"], button[data-kind="visited"][data-stratum-count="3"], button[data-kind="visited"][data-stratum-count="4"], button[data-kind="visited"][data-stratum-count="5"]',
    );
    const multiStratumCount = await multiStratumBadges.count();
    expect(multiStratumCount).toBeGreaterThanOrEqual(20);
    await expect(multiStratumBadges.first()).toContainText(/[2-5]層/);
    const markerPosition = await multiStratumBadges
      .first()
      .evaluate((el) => getComputedStyle(el).position);
    expect(markerPosition).toBe("absolute");

    // 0-layer inactive spots must remain in DOM with CSS dimming applied (opacity < 0.6)
    const zeroLayerMarkers = page.locator(
      'button[data-kind="visited"][data-stratum-count="0"][data-active="false"]',
    );
    const zeroLayerCount = await zeroLayerMarkers.count();
    expect(zeroLayerCount).toBeGreaterThanOrEqual(10);
    const zeroLayerOpacity = await zeroLayerMarkers
      .first()
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity));
    expect(zeroLayerOpacity).toBeLessThan(0.6);

    // Single-stratum filter (第1層) must STILL preserve full DOM markers (no Canvas hijack)
    const layer1Button = page.getByRole("button", { name: /第1層/ }).first();
    await layer1Button.click();
    await page.waitForTimeout(250);
    const l1DomVisitedCount = await page.locator('button[data-kind="visited"]').count();
    expect(l1DomVisitedCount).toBeGreaterThanOrEqual(150);
    expect(
      await page
        .locator('button[data-kind="visited"][data-stratum-count="0"][data-active="false"][data-viewshed="true"]')
        .count(),
    ).toBe(0);

    // Clicking a multi-stratum marker opens STRATUM inspector; close button dismisses it
    await page.getByRole("button", { name: "全5層の累重" }).click();
    await multiStratumBadges.first().click({ force: true });
    const inspectorCloseBtn = page.getByRole("button", { name: /閉じる/ }).first();
    await expect(inspectorCloseBtn).toBeVisible({ timeout: 10_000 });
    await inspectorCloseBtn.click();

    // Dual-ruler switch: 時代層 (L1–L5) ⇄ 祈り層 (P1–P5)
    await page.getByRole("button", { name: /祈り層/ }).click();
    await expect(page.locator('main[data-stratum-axis="devotion"]')).toBeVisible();
    await expect(page.getByRole("button", { name: "全5相の結晶" })).toBeVisible();
    await expect
      .poll(async () => page.locator('button[data-kind="visited"]').count(), { timeout: 10_000 })
      .toBeGreaterThanOrEqual(150);
    const devotionBadges = page.locator(
      'button[data-kind="visited"][data-stratum-count="2"], button[data-kind="visited"][data-stratum-count="3"], button[data-kind="visited"][data-stratum-count="4"], button[data-kind="visited"][data-stratum-count="5"]',
    );
    expect(await devotionBadges.count()).toBeGreaterThanOrEqual(20);
    await expect(devotionBadges.first()).toContainText(/[2-5]相/);
    await expect(devotionBadges.first()).not.toContainText(/層/);
    await page.getByRole("button", { name: /時代層/ }).click();
    await expect(page.locator('main[data-stratum-axis="era"]')).toBeVisible();
    await expect(page.getByRole("button", { name: "全5層の累重" })).toBeVisible();
    await expect(multiStratumBadges.first()).toContainText(/[2-5]層/);

    // 2D Era × Devotion Matrix tab & L5×P5 live map cross-filtering + floating banner (Issue #66/#67)
    const matrixTab = page.getByRole("tab", { name: /2軸マトリクス/ });
    await matrixTab.click();
    await expect(page.getByRole("grid", { name: "時代層×祈り層 2軸マトリクス" })).toBeVisible();
    const cell55 = page.locator('button[data-cell-key="5:5"]');
    await expect(cell55).toBeVisible();
    await cell55.click();
    const matrixResults = page.getByRole("region", { name: "選択座標の地点一覧" });
    await expect(matrixResults).toBeVisible();
    const matrixBanner = page.locator('[data-matrix-banner="bedrock_rich_devotion"]');
    await expect(matrixBanner).toBeVisible();
    await expect(matrixBanner).toContainText("時代L5層 × 祈りP5相");
    await expect
      .poll(async () => page.locator('button[data-kind="visited"][data-stratum-count="0"]').count(), {
        timeout: 10_000,
      })
      .toBeGreaterThanOrEqual(100);
    await matrixResults.getByRole("button", { name: /宗像大社 辺津宮/ }).click();
    await expect(page.locator('aside[aria-label="選択した地点の時代地層情報"]')).toContainText(
      "宗像大社 辺津宮",
    );
    await page.keyboard.press("Escape");
    await expect(matrixBanner).toBeVisible();
    await matrixBanner.getByRole("button", { name: "2軸マトリクス絞り込みを解除" }).click();
    await expect(matrixBanner).toBeHidden();
    await page.getByRole("tab", { name: /重層・パターン/ }).click();

    // -------------------------------------------------------------------------
    // 2. OVERVIEW MODE (LENS tab default / 全体): wide zoom offloads unselected spots to Canvas
    // -------------------------------------------------------------------------
    await lensTab.click();
    await expect(page.locator("main[data-mode='lens']")).toBeVisible();
    await expect
      .poll(async () => page.locator('button[data-kind="visited"]').count(), { timeout: 10_000 })
      .toBeLessThan(80);

    // -------------------------------------------------------------------------
    // 3. LENS TOPIC MODE: off-topic spots offload to Canvas while topic spots stay rich DOM pins
    // -------------------------------------------------------------------------
    const lensNav = page.getByRole("navigation", { name: "探索を見直すレンズ" });
    await lensNav.getByRole("button", { name: "神・系譜", exact: true }).click();
    await expect
      .poll(async () => page.locator('button[data-kind="visited"]').count(), { timeout: 10_000 })
      .toBeGreaterThan(0);
    const lensDomVisitedCount = await page.locator('button[data-kind="visited"]').count();
    expect(lensDomVisitedCount).toBeLessThan(120);
    expect(
      await page.locator('button[data-ghost="true"][data-viewshed="true"]').count(),
    ).toBe(0);

    // -------------------------------------------------------------------------
    // 4. ROUNDTRIP BACK TO STRATUM: full DOM markers & multi-stratum badges cleanly restore
    // -------------------------------------------------------------------------
    await stratumTab.click();
    await expect(page.locator("main[data-mode='stratum']")).toBeVisible();
    await expect
      .poll(async () => page.locator('button[data-kind="visited"]').count(), { timeout: 10_000 })
      .toBeGreaterThanOrEqual(150);

    // Zero uncaught runtime errors across all 3 modes
    expect(pageErrors).toEqual([]);
  });
});
