import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  PALEO_VIEWSHED_MANIFEST,
  hasPaleoConceptForSpot,
  resolveViewshedForSpot,
} from "./paleo-viewshed";
import { PaleoViewshedCardView } from "@/app/review/paleo-viewshed-card";
import {
  clampCurtainPercent,
  resolveEffectiveConceptCompareMode,
} from "@/app/review/paleo-viewshed-concept-stage";

describe("Paleo Viewshed Phase-3 AI Paleo-Landscape Concept Mode (Issue #71)", () => {
  const publicRoot = path.resolve(__dirname, "../../public");

  it("populates valid paleoConcept metadata & <=350KB WebP assets for covered spots without local path leaks", () => {
    const coveredSpots = PALEO_VIEWSHED_MANIFEST.spotOrder.filter((spotId) =>
      hasPaleoConceptForSpot(resolveViewshedForSpot(spotId)),
    );

    expect(coveredSpots.length).toBeGreaterThanOrEqual(11);
    for (const expectedId of [
      "spot-sumiyoshi-hakata",
      "spot-kamado-jinja-jogu",
      "spot-yoshinogari-site",
      "spot-mekari-jinja",
      "spot-import-3048de44",
    ]) {
      expect(coveredSpots, `Expected paleoConcept for ${expectedId}`).toContain(expectedId);
    }

    for (const spotId of coveredSpots) {
      const spot = resolveViewshedForSpot(spotId)!;
      const concept = spot.paleoConcept!;
      expect(concept.seaLevelM).toBe(5);
      expect(concept.dioramaUrl).toMatch(new RegExp(`^/maps/viewshed/${spotId}/concept-5m\\.webp$`));
      expect(concept.eraContext.length).toBeGreaterThan(5);
      expect(concept.ecologyNote.length).toBeGreaterThan(10);
      expect(concept.disclaimer).toContain("生成AI");
      expect(concept.disclaimer).toContain("想像イメージ");

      const absPath = path.join(publicRoot, concept.dioramaUrl.replace(/^\//, ""));
      expect(fs.existsSync(absPath), `Missing WebP: ${absPath}`).toBe(true);
      const stat = fs.statSync(absPath);
      expect(stat.size).toBeGreaterThan(0);
      expect(stat.size).toBeLessThanOrEqual(350 * 1024);
      if (concept.dioramaBytes !== undefined) {
        expect(concept.dioramaBytes).toBe(stat.size);
      }
    }
  });

  it("renders concept-5m image with basePath prefix, epistemic concept bar, and optional SVG/pin overlay", () => {
    const sumiyoshi = resolveViewshedForSpot("spot-sumiyoshi-hakata")!;
    expect(sumiyoshi.paleoConcept).toBeDefined();

    const prevBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
    process.env.NEXT_PUBLIC_BASE_PATH = "/ResoWorld";
    try {
      const cleanHtml = renderToStaticMarkup(
        createElement(PaleoViewshedCardView, {
          spot: sumiyoshi,
          viewMode: "concept",
          seaMix: 1,
          visibleOnly: false,
          showConceptPins: false,
          activeLandmarkName: null,
          sliderId: "concept-slider",
          onChangeViewMode: () => {},
          onChangeSeaMix: () => {},
          onToggleVisibleOnly: () => {},
          onToggleConceptPins: () => {},
          onFocusLandmark: () => {},
          onSelectLandmark: () => {},
        }),
      );

      expect(cleanHtml).toContain('data-viewshed-mode="concept"');
      expect(cleanHtml).toContain("/ResoWorld/maps/viewshed/spot-sumiyoshi-hakata/concept-5m.webp");
      expect(cleanHtml).toContain('data-testid="paleo-viewshed-concept-bar"');
      expect(cleanHtml).toContain(sumiyoshi.paleoConcept!.eraContext);
      expect(cleanHtml).toContain(sumiyoshi.paleoConcept!.disclaimer);
      expect(cleanHtml).not.toContain("<svg");
      expect(cleanHtml).not.toContain('type="range"');

      const pinnedHtml = renderToStaticMarkup(
        createElement(PaleoViewshedCardView, {
          spot: sumiyoshi,
          viewMode: "concept",
          seaMix: 1,
          visibleOnly: false,
          showConceptPins: true,
          activeLandmarkName: null,
          sliderId: "concept-slider-pinned",
          onChangeViewMode: () => {},
          onChangeSeaMix: () => {},
          onToggleVisibleOnly: () => {},
          onToggleConceptPins: () => {},
          onFocusLandmark: () => {},
          onSelectLandmark: () => {},
        }),
      );
      expect(pinnedHtml).toContain("<svg");
      expect(pinnedHtml).toContain("<line");
      expect(pinnedHtml).toContain('data-viewshed-filter="visible"');
    } finally {
      if (prevBasePath === undefined) {
        delete process.env.NEXT_PUBLIC_BASE_PATH;
      } else {
        process.env.NEXT_PUBLIC_BASE_PATH = prevBasePath;
      }
    }
  });

  it("omits concept mode button and safely falls back to diorama for spots without paleoConcept", () => {
    const mizuki = resolveViewshedForSpot("spot-mizuki-fortification")!;
    expect(hasPaleoConceptForSpot(mizuki)).toBe(false);

    const html = renderToStaticMarkup(
      createElement(PaleoViewshedCardView, {
        spot: mizuki,
        viewMode: "concept",
        seaMix: 1,
        visibleOnly: false,
        showConceptPins: false,
        activeLandmarkName: null,
        sliderId: "fallback-slider",
        onChangeViewMode: () => {},
        onChangeSeaMix: () => {},
        onToggleVisibleOnly: () => {},
        onFocusLandmark: () => {},
        onSelectLandmark: () => {},
      }),
    );

    expect(html).not.toContain('data-viewshed-mode="concept"');
    expect(html).not.toContain('data-testid="paleo-viewshed-concept-bar"');
    expect(html).toContain("/maps/viewshed/spot-mizuki-fortification/diorama-5m.webp");
    expect(html).toContain('type="range"');
  });

  it("clamps curtain percentages and safely falls back side-by-side outside lightbox", () => {
    expect(clampCurtainPercent(-10)).toBe(0);
    expect(clampCurtainPercent(140)).toBe(100);
    expect(clampCurtainPercent(Number.NaN)).toBe(50);
    expect(clampCurtainPercent(64.6)).toBe(65);
    expect(resolveEffectiveConceptCompareMode("side-by-side", "inline")).toBe("curtain");
    expect(resolveEffectiveConceptCompareMode("side-by-side", "lightbox")).toBe("side-by-side");
    expect(resolveEffectiveConceptCompareMode("curtain", "inline")).toBe("curtain");
  });

  it("renders DEM/concept curtain wipe with synchronized images, clip-path, slider handle, and omits side-by-side on inline variant", () => {
    const sumiyoshi = resolveViewshedForSpot("spot-sumiyoshi-hakata")!;
    const prevBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
    process.env.NEXT_PUBLIC_BASE_PATH = "/ResoWorld";
    try {
      const html = renderToStaticMarkup(
        createElement(PaleoViewshedCardView, {
          spot: sumiyoshi,
          variant: "inline",
          viewMode: "concept",
          seaMix: 1,
          visibleOnly: false,
          showConceptPins: false,
          conceptCompareMode: "curtain",
          conceptCurtainPercent: 65,
          activeLandmarkName: null,
          sliderId: "curtain-slider",
          onChangeViewMode: () => {},
          onChangeSeaMix: () => {},
          onToggleVisibleOnly: () => {},
          onFocusLandmark: () => {},
          onSelectLandmark: () => {},
        }),
      );

      expect(html).toContain('data-concept-compare-mode="curtain"');
      expect(html).toContain("/ResoWorld/maps/viewshed/spot-sumiyoshi-hakata/diorama-5m.webp");
      expect(html).toContain("/ResoWorld/maps/viewshed/spot-sumiyoshi-hakata/concept-5m.webp");
      expect(html).toMatch(/clip-path:\s*inset\(0 35% 0 0\)/);
      expect(html).toContain('data-viewshed-curtain-handle="true"');
      expect(html).toContain('aria-valuenow="65"');
      expect(html).toContain('data-testid="paleo-viewshed-curtain-controls"');
      expect(html).not.toContain('data-viewshed-compare-mode="side-by-side"');
    } finally {
      if (prevBasePath === undefined) {
        delete process.env.NEXT_PUBLIC_BASE_PATH;
      } else {
        process.env.NEXT_PUBLIC_BASE_PATH = prevBasePath;
      }
    }
  });

  it("renders side-by-side comparison inside lightbox with dual lightweight overlays and falls back on inline variant", () => {
    const sumiyoshi = resolveViewshedForSpot("spot-sumiyoshi-hakata")!;

    const lightboxHtml = renderToStaticMarkup(
      createElement(PaleoViewshedCardView, {
        spot: sumiyoshi,
        variant: "lightbox",
        viewMode: "concept",
        seaMix: 1,
        visibleOnly: false,
        showConceptPins: true,
        conceptCompareMode: "side-by-side",
        conceptCurtainPercent: 50,
        activeLandmarkName: null,
        sliderId: "side-by-side-slider",
        onChangeViewMode: () => {},
        onChangeSeaMix: () => {},
        onToggleVisibleOnly: () => {},
        onFocusLandmark: () => {},
        onSelectLandmark: () => {},
      }),
    );

    expect(lightboxHtml).toContain('data-viewshed-compare-mode="side-by-side"');
    expect(lightboxHtml).toContain('data-concept-compare-mode="side-by-side"');
    expect(lightboxHtml).toContain('data-viewshed-pane="dem"');
    expect(lightboxHtml).toContain('data-viewshed-pane="concept"');
    expect(lightboxHtml).toContain("/maps/viewshed/spot-sumiyoshi-hakata/diorama-5m.webp");
    expect(lightboxHtml).toContain("/maps/viewshed/spot-sumiyoshi-hakata/concept-5m.webp");
    expect((lightboxHtml.match(/<svg/g) ?? []).length).toBe(2);
    expect(lightboxHtml).toContain("<line");

    const inlineFallbackHtml = renderToStaticMarkup(
      createElement(PaleoViewshedCardView, {
        spot: sumiyoshi,
        variant: "inline",
        viewMode: "concept",
        seaMix: 1,
        visibleOnly: false,
        showConceptPins: false,
        conceptCompareMode: "side-by-side",
        conceptCurtainPercent: 50,
        activeLandmarkName: null,
        sliderId: "inline-fallback-slider",
        onChangeViewMode: () => {},
        onChangeSeaMix: () => {},
        onToggleVisibleOnly: () => {},
        onFocusLandmark: () => {},
        onSelectLandmark: () => {},
      }),
    );

    expect(inlineFallbackHtml).toContain('data-concept-compare-mode="curtain"');
    expect(inlineFallbackHtml).not.toContain('data-concept-compare-mode="side-by-side"');
  });
});
