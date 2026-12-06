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
});
