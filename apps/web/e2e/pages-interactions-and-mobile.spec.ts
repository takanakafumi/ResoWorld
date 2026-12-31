import { expect, test, type Page } from "@playwright/test";

async function stubExternalMapTiles(page: Page) {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => {
    const url = route.request().url();
    if (url.includes("tile.openstreetmap.org") || url.includes("cyberjapandata.gsi.go.jp")) {
      const emptyPng = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "base64",
      );
      return route.fulfill({ status: 200, contentType: "image/png", body: emptyPng });
    }
    return route.abort();
  });
}

test.describe("Pages Static Export — Interactions, Sanctuary Complex Lv.3 & Mobile Symmetry", () => {
  test("Desktop: Composite Sanctuary Lv.3 1-click sibling navigation and Escape dismissal in STRATUM", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await stubExternalMapTiles(page);
    await page.goto("./review", { waitUntil: "domcontentloaded" });

    // Wait for STRATUM DOM markers to mount and dispatch click directly on Jogu marker
    // (at wide zoom Mt. Homan's 7 dense summit/slope pins overlap visually)
    const joguMarker = page.locator('button[data-spot-id="spot-kamado-jinja-jogu"]');
    await expect(joguMarker).toBeAttached({ timeout: 20_000 });
    await joguMarker.evaluate((el: HTMLElement) => el.click());

    const stratumInspector = page.locator('aside[aria-label="選択した地点の時代地層情報"]');
    await expect(stratumInspector).toBeVisible({ timeout: 10_000 });
    await expect(stratumInspector).toContainText("宝満宮 竈門神社（上宮・宝満山山頂）");

    // Ontology Lv.3 SanctuaryComplexCard displays complex and sibling precincts
    const complexCard = stratumInspector.locator('[data-testid="sanctuary-complex-card"]');
    await expect(complexCard).toBeVisible();
    await expect(complexCard).toContainText("宝満山・竈門神社 聖域群");

    // Option A SpotQuestionsCard surfaces existing question Claims on Jogu without schema change
    const questionsCard = stratumInspector.locator('[data-testid="spot-questions-card"]');
    await expect(questionsCard).toBeVisible();
    await expect(questionsCard).toContainText("残っている問い");

    // 1-click jump from Upper Shrine (Jogu) to Lower Shrine (Gegu)
    const geguChip = complexCard.locator('[data-sanctuary-member-id="spot-kamado-jinja-gegu"]');
    await expect(geguChip).toBeVisible();
    await geguChip.click();

    await expect(stratumInspector).toContainText("宝満宮 竈門神社（下宮）");
    await expect(complexCard.locator('[data-sanctuary-member-id="spot-kamado-jinja-gegu"]')).toHaveAttribute(
      "aria-current",
      "location",
    );

    // Floating inspector supersedes eraRail / markers and dismisses cleanly via Escape (ADR-0028)
    await page.keyboard.press("Escape");
    await expect(stratumInspector).toBeHidden({ timeout: 10_000 });
    expect(pageErrors).toEqual([]);
  });

  test("Desktop: LENS perspective & topic switching (religion -> Homan Shugendo, politics -> Defense) renders cleanly", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await stubExternalMapTiles(page);
    await page.goto("./review", { waitUntil: "domcontentloaded" });

    const lensTab = page.getByRole("tab", { name: /LENS/ });
    await expect(lensTab).toBeVisible({ timeout: 20_000 });
    await lensTab.click();
    await expect(page.locator("main[data-mode='lens']")).toBeVisible();

    const lensNav = page.getByRole("navigation", { name: "探索を見直すレンズ" });
    await lensNav.getByRole("button", { name: "宗教", exact: true }).click();

    const usaTopicTab = page.getByRole("tab", { name: /宇佐八幡と六郷満山/ }).first();
    await expect(usaTopicTab).toBeVisible({ timeout: 10_000 });
    await expect(usaTopicTab.locator('img[data-topic-visual-thumb="true"]')).toBeVisible();

    const shugendoTopicTab = page.getByRole("tab", { name: /宝満山・英彦山・若杉山/ }).first();
    await expect(shugendoTopicTab).toBeVisible({ timeout: 10_000 });
    await shugendoTopicTab.click();
    await expect(shugendoTopicTab).toHaveAttribute("aria-selected", "true");

    await expect(page.locator("svg").first()).toBeVisible({ timeout: 10_000 });

    // Topic-level 3D Paleo Viewshed strip surfaces Homan-san 3D lightbox cleanly
    const viewshedStrip = page.getByTestId("topic-viewshed-strip");
    await expect(viewshedStrip).toBeVisible({ timeout: 10_000 });
    await viewshedStrip.locator('button[data-topic-viewshed-spot="spot-kamado-jinja-jogu"]').click();

    const lightbox = page.getByTestId("paleo-viewshed-lightbox");
    await expect(lightbox).toBeVisible({ timeout: 10_000 });
    await expect(lightbox).toContainText("宝満山・竈門神社上宮からの古代視界");

    // Issue #74: Lightbox opens directly in 🎨 古代景観 (+5m) with pins ON by default, supports pin toggle & DEM sea-level switch
    const conceptBar = lightbox.getByTestId("paleo-viewshed-concept-bar");
    await expect(conceptBar).toBeVisible();
    await expect(lightbox.locator('img[src*="concept-5m.webp"]')).toBeVisible();
    await expect(lightbox.locator("svg line").first()).toBeVisible();

    const pinsToggle = lightbox.locator('button[data-viewshed-pins-toggle="true"]');
    await expect(pinsToggle).toHaveAttribute("aria-pressed", "true");
    await pinsToggle.click();
    await expect(pinsToggle).toHaveAttribute("aria-pressed", "false");
    await expect(lightbox.locator("svg line")).toHaveCount(0);
    await pinsToggle.click();
    await expect(pinsToggle).toHaveAttribute("aria-pressed", "true");
    await expect(lightbox.locator("svg line").first()).toBeVisible();

    await lightbox.locator('button[data-viewshed-back-to-dem="true"]').click();
    await expect(conceptBar).toBeHidden();
    await expect(lightbox.locator('img[src*="diorama-5m.webp"]')).toBeVisible();
    await expect(lightbox.locator('input[type="range"]')).toBeVisible();

    await lightbox.getByRole("button", { name: "拡大ビューを閉じる" }).click();
    await expect(lightbox).toBeHidden({ timeout: 10_000 });

    await lensNav.getByRole("button", { name: "政治・社会", exact: true }).click();
    await expect
      .poll(async () => page.locator('button[data-kind="visited"]').count(), { timeout: 10_000 })
      .toBeGreaterThan(0);

    // Issue #75: LENS topic symbolic visual thumbnail & lightbox flow
    const dazaifuTopicTab = page.getByRole("tab", { name: /白村江後の古代国防・山城/ }).first();
    await expect(dazaifuTopicTab).toBeVisible({ timeout: 10_000 });
    await expect(dazaifuTopicTab.locator('img[data-topic-visual-thumb="true"]')).toBeVisible();
    await dazaifuTopicTab.click();
    await expect(dazaifuTopicTab).toHaveAttribute("aria-selected", "true");

    const visualTrigger = page.locator('button[data-topic-visual-trigger="true"]');
    await expect(visualTrigger).toBeVisible({ timeout: 10_000 });
    await visualTrigger.click();
    const visualLightbox = page.getByTestId("topic-visual-lightbox");
    await expect(visualLightbox).toBeVisible({ timeout: 10_000 });
    await expect(visualLightbox.locator('img[src*="dazaifu-defense-preset.webp"]')).toBeVisible();
    await expect(visualLightbox).toContainText("生成AI");
    await visualLightbox.getByRole("button", { name: "象徴イメージを閉じる" }).click();
    await expect(visualLightbox).toBeHidden({ timeout: 10_000 });

    // Verify full 5-perspective UI parity (Issue #76/#77: zero emoji fallback thumbnails)
    const perspectiveChecks = [
      { buttonLabel: "神・系譜", minTopics: 7 },
      { buttonLabel: "宗教", minTopics: 9 },
      { buttonLabel: "政治・社会", minTopics: 10 },
      { buttonLabel: "人物", minTopics: 3 },
      { buttonLabel: "ルート", minTopics: 5 },
    ] as const;

    const topicList = page.getByRole("tablist", { name: "トピック一覧" });
    for (const check of perspectiveChecks) {
      await lensNav.getByRole("button", { name: check.buttonLabel, exact: true }).click();
      await expect(topicList).toBeVisible({ timeout: 10_000 });
      const tabs = topicList.getByRole("tab");
      const tabCount = await tabs.count();
      expect(tabCount).toBeGreaterThanOrEqual(check.minTopics);
      await expect(topicList.locator('img[data-topic-visual-thumb="true"]')).toHaveCount(tabCount);
    }

    await lensNav.getByRole("button", { name: "人物", exact: true }).click();
    const chieftainsTab = topicList.getByRole("tab", { name: /筑紫君磐井/ }).first();
    await expect(chieftainsTab).toBeVisible({ timeout: 10_000 });
    await expect(chieftainsTab.locator('img[data-topic-visual-thumb="true"]')).toBeVisible();
    const genpeiTab = topicList.getByRole("tab", { name: /源平合戦/ }).first();
    await expect(genpeiTab).toBeVisible({ timeout: 10_000 });
    await expect(genpeiTab.locator('img[data-topic-visual-thumb="true"]')).toBeVisible();

    await lensNav.getByRole("button", { name: "神・系譜", exact: true }).click();
    await expect(
      topicList.getByRole("tab", { name: /神武東征/ }).first().locator('img[data-topic-visual-thumb="true"]'),
    ).toBeVisible();
    await expect(
      topicList.getByRole("tab", { name: /出雲国譲り/ }).first().locator('img[data-topic-visual-thumb="true"]'),
    ).toBeVisible();

    await lensNav.getByRole("button", { name: "ルート", exact: true }).click();
    const mineralTab = topicList.getByRole("tab", { name: /古代列島鉱物交易/ }).first();
    await expect(mineralTab).toBeVisible({ timeout: 10_000 });
    await expect(mineralTab.locator('img[data-topic-visual-thumb="true"]')).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("Desktop (1920x1080): Tight header/bar heights and full-height map/diagram viewport without empty footer band", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.setViewportSize({ width: 1920, height: 1080 });
    await stubExternalMapTiles(page);
    await page.goto("./review", { waitUntil: "domcontentloaded" });

    const topbar = page.locator("header").first();
    const mapPanel = page.locator('section[aria-label="アトラス地図"]');

    await expect(topbar).toBeVisible({ timeout: 20_000 });
    await expect(mapPanel).toBeVisible({ timeout: 20_000 });

    const metrics = await page.evaluate(() => {
      const headerEl = document.querySelector("header");
      const mapEl = document.querySelector('section[aria-label="アトラス地図"]');
      const barEl = headerEl?.nextElementSibling as HTMLElement | null;
      return {
        headerHeight: headerEl?.getBoundingClientRect().height ?? 0,
        barHeight: barEl?.getBoundingClientRect().height ?? 0,
        mapHeight: mapEl?.getBoundingClientRect().height ?? 0,
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
        hasStaleFooter: document.body.innerText.includes("Atlas設定に2地点以上を結ぶテーマを追加すると"),
      };
    });

    expect(metrics.headerHeight).toBeLessThanOrEqual(56);
    expect(metrics.barHeight).toBeLessThanOrEqual(56);
    expect(metrics.mapHeight).toBeGreaterThanOrEqual(940);
    expect(metrics.hasStaleFooter).toBe(false);
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.innerHeight + 2);
    expect(pageErrors).toEqual([]);
  });

  test("Mobile (390x844): Version badge visible, zero horizontal overflow, quick-selection card open & close symmetry", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await stubExternalMapTiles(page);
    await page.goto("./review", { waitUntil: "domcontentloaded" });

    // Version badge must remain visible on mobile viewports (Architecture Invariant 8)
    const versionBadge = page.locator("header").getByText(/^v-[0-9a-f]{7}$/i);
    await expect(versionBadge).toBeVisible({ timeout: 20_000 });

    // Mode tabs and stratum navigation fit cleanly inside mobile viewport without horizontal overflow
    const modeTablist = page.getByRole("tablist", { name: "探索モード切り替え" });
    await expect(modeTablist).toBeVisible({ timeout: 15_000 });
    const tablistBox = await modeTablist.boundingBox();
    expect(tablistBox).not.toBeNull();
    expect(tablistBox!.x + tablistBox!.width).toBeLessThanOrEqual(392);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(2);

    // Mobile (390x844): 時代層 ⇄ 祈り層 toggle must be immediately visible & tappable on initial Map screen
    const devotionBtn = page.getByRole("button", { name: /祈り層/ });
    await expect(devotionBtn).toBeVisible({ timeout: 10_000 });
    const devotionBtnBox = await devotionBtn.boundingBox();
    expect(devotionBtnBox).not.toBeNull();
    expect(devotionBtnBox!.x + devotionBtnBox!.width).toBeLessThanOrEqual(392);

    await devotionBtn.click();
    await expect(page.locator('main[data-stratum-axis="devotion"]')).toBeVisible();
    await expect(page.getByRole("button", { name: "全5相の結晶" })).toBeVisible();
    const bottomNav = page.getByRole("navigation", { name: "スマホ表示切替ナビゲーション" });
    await expect(bottomNav).toContainText("祈り・7項目");
    const mobileDevotionBadges = page.locator(
      'button[data-kind="visited"][data-stratum-count="4"], button[data-kind="visited"][data-stratum-count="5"]',
    );
    await expect(mobileDevotionBadges.first()).toContainText(/[45]相/);
    const devotionOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(devotionOverflow).toBeLessThanOrEqual(2);

    await page.getByRole("button", { name: /時代層/ }).click();
    await expect(page.locator('main[data-stratum-axis="era"]')).toBeVisible();
    await expect(page.getByRole("button", { name: "全5層の累重" })).toBeVisible();

    // Selecting a spot marker opens the mobile quick-selection card within viewport bounds
    const joguMarker = page.locator('button[data-spot-id="spot-kamado-jinja-jogu"]');
    await expect(joguMarker).toBeAttached({ timeout: 15_000 });
    await joguMarker.evaluate((el: HTMLElement) => el.click());

    const mobileCard = page.locator('div[aria-label="選択中の地点・接続クイック情報"]');
    await expect(mobileCard).toBeVisible({ timeout: 10_000 });
    await expect(mobileCard).toContainText("宝満宮 竈門神社（上宮・宝満山山頂）");

    const cardBox = await mobileCard.boundingBox();
    expect(cardBox).not.toBeNull();
    expect(cardBox!.x).toBeGreaterThanOrEqual(-1);
    expect(cardBox!.x + cardBox!.width).toBeLessThanOrEqual(392);
    expect(cardBox!.height).toBeGreaterThan(40);

    // Close button cleanly dismisses spot selection and returns mobile card to empty prompt (ADR-0028 symmetry)
    const closeBtn = mobileCard.locator('button[aria-label="地点の選択を閉じる"]');
    await closeBtn.scrollIntoViewIfNeeded();
    await expect(closeBtn).toBeVisible();
    await closeBtn.click();
    await expect(closeBtn).toBeHidden({ timeout: 10_000 });
    await expect(mobileCard).toContainText("地図上のピンをタップすると");

    // Mobile (390x844): Switch to Stratum tab -> 🧭 2軸マトリクス, tap Q1, jump to Map, verify banner & dismiss (Issue #66/#67)
    await bottomNav.getByRole("button", { name: /地層・7項目/ }).click();
    const mobileMatrixTab = page.getByRole("tab", { name: /2軸マトリクス/ });
    await expect(mobileMatrixTab).toBeVisible({ timeout: 10_000 });
    await mobileMatrixTab.click();
    await expect(page.getByRole("grid", { name: "時代層×祈り層 2軸マトリクス" })).toBeVisible();
    const matrixOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(matrixOverflow).toBeLessThanOrEqual(2);

    const q1Card = page.locator('[aria-label="4象限フィルタ"] button[data-quadrant="bedrock_rich_devotion"]');
    await q1Card.click();
    const mapJumpBtn = page.getByRole("button", { name: /地図で分布を見る/ });
    await expect(mapJumpBtn).toBeVisible();
    await mapJumpBtn.click();
    await expect(page.locator('main[data-mobile-tab="map"]')).toBeVisible();
    const mobileBanner = page.locator('[data-matrix-banner="bedrock_rich_devotion"]');
    await expect(mobileBanner).toBeVisible();
    const bannerBox = await mobileBanner.boundingBox();
    expect(bannerBox).not.toBeNull();
    expect(bannerBox!.x + bannerBox!.width).toBeLessThanOrEqual(392);
    const mobileMapOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(mobileMapOverflow).toBeLessThanOrEqual(2);
    await mobileBanner.getByRole("button", { name: "2軸マトリクス絞り込みを解除" }).click();
    await expect(mobileBanner).toBeHidden();

    expect(pageErrors).toEqual([]);
  });

  test("Nature filter & sanctuary complex atmosphere (STRATUM ambient, selective filters, reset, OVERVIEW rest)", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await stubExternalMapTiles(page);
    await page.goto("./review", { waitUntil: "domcontentloaded" });

    const filterSelect = page.locator("#nature-filter-select");
    await expect(filterSelect).toBeVisible({ timeout: 20_000 });

    const sanctuaryCanvas = page.locator("canvas[data-sanctuary-overlay-mode]");
    // Initial STRATUM mode displays ambient mist + stratified contours for all 17 complexes
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-overlay-mode", "ambient");
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-enclosure-count", "17");

    // 1. Switch to weighted_core: ambient mode stays on, narrowed to Tier-3 complexes only
    await filterSelect.selectOption("weighted_core");
    await expect
      .poll(async () => page.locator('button[data-kind="visited"][data-weight-tier="3"]').count(), {
        timeout: 10_000,
      })
      .toBeGreaterThanOrEqual(15);
    const totalAfterCore = await page.locator('button[data-kind="visited"]').count();
    expect(totalAfterCore).toBeLessThan(40);
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-overlay-mode", "ambient");
    const coreEnclosureCount = Number(
      await sanctuaryCanvas.getAttribute("data-sanctuary-enclosure-count"),
    );
    expect(coreEnclosureCount).toBeGreaterThanOrEqual(10);
    expect(coreEnclosureCount).toBeLessThan(17);
    await expect(page.getByRole("button", { name: "地層/性格フィルタを解除" })).toBeVisible();

    // 2. Switch to museums_only: ambient sanctuary mist fades cleanly to "none" (0)
    await filterSelect.selectOption("museums_only");
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-overlay-mode", "none");
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-enclosure-count", "0");

    // 3. Switch to complex_only -> all 17 sanctuary enclosures appear with inspection labels
    await filterSelect.selectOption("complex_only");
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-overlay-mode", "all-complexes");
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-enclosure-count", "17");
    await expect
      .poll(async () => page.locator('button[data-kind="visited"][data-complex-primary="true"]').count(), {
        timeout: 10_000,
      })
      .toBeGreaterThanOrEqual(17);

    // 4. Reset button cleanly restores all spots & STRATUM ambient mode (17)
    await page.getByRole("button", { name: "地層/性格フィルタを解除" }).click();
    await expect(filterSelect).toHaveValue("all");
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-overlay-mode", "ambient");
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-enclosure-count", "17");

    // 5. Switching to OVERVIEW (LENS tab) hides ambient enclosures cleanly
    await page.getByRole("tab", { name: /LENS/ }).click();
    await expect(page.locator("main[data-mode='lens']")).toBeVisible();
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-overlay-mode", "none");
    await expect(sanctuaryCanvas).toHaveAttribute("data-sanctuary-enclosure-count", "0");
    expect(pageErrors).toEqual([]);
  });
});
