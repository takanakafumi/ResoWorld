import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  PALEO_VIEWSHED_MANIFEST,
  hasPaleoConceptForSpot,
  resolveInitialViewshedViewMode,
  resolveViewshedForSpot,
} from "./paleo-viewshed";
import { PaleoViewshedCard, PaleoViewshedCardView } from "@/app/review/paleo-viewshed-card";

describe("Paleo Viewshed AI Paleo-Landscape Concept Mode (Issue #71 / #74)", () => {
  const publicRoot = path.resolve(__dirname, "../../public");

  it("populates valid paleoConcept metadata & <=350KB WebP assets for covered spots without local path leaks", () => {
    const coveredSpots = PALEO_VIEWSHED_MANIFEST.spotOrder.filter((spotId) =>
      hasPaleoConceptForSpot(resolveViewshedForSpot(spotId)),
    );

    expect(coveredSpots.length).toBeGreaterThanOrEqual(13);
    expect(coveredSpots).toEqual(PALEO_VIEWSHED_MANIFEST.spotOrder);
    for (const expectedId of [
      "spot-sumiyoshi-hakata",
      "spot-kamado-jinja-jogu",
      "spot-yoshinogari-site",
      "spot-mekari-jinja",
      "spot-import-3048de44",
      "spot-entity-c7a88993fa1035fe5cf1",
      "spot-mizuki-fortification",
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

  it("defaults covered spots to concept mode with pins ON, and allows toggling pins OFF cleanly", () => {
    const sumiyoshi = resolveViewshedForSpot("spot-sumiyoshi-hakata")!;
    expect(resolveInitialViewshedViewMode(sumiyoshi)).toBe("concept");

    const prevBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
    process.env.NEXT_PUBLIC_BASE_PATH = "/ResoWorld";
    try {
      const defaultCardHtml = renderToStaticMarkup(
        createElement(PaleoViewshedCard, { spotId: "spot-sumiyoshi-hakata" }),
      );
      expect(defaultCardHtml).toContain('data-viewshed-mode="concept"');
      expect(defaultCardHtml).toContain("/ResoWorld/maps/viewshed/spot-sumiyoshi-hakata/concept-5m.webp");
      expect(defaultCardHtml).toContain('data-testid="paleo-viewshed-concept-bar"');
      expect(defaultCardHtml).toContain('data-viewshed-pins-toggle="true"');
      expect(defaultCardHtml).toContain(sumiyoshi.paleoConcept!.eraContext);
      expect(defaultCardHtml).toContain(sumiyoshi.paleoConcept!.disclaimer);
      expect(defaultCardHtml).toContain("<svg");
      expect(defaultCardHtml).toContain("<line");
      expect(defaultCardHtml).toContain('data-viewshed-filter="visible"');
      expect(defaultCardHtml).not.toContain('type="range"');

      const pinsOffHtml = renderToStaticMarkup(
        createElement(PaleoViewshedCardView, {
          spot: sumiyoshi,
          viewMode: "concept",
          seaMix: 1,
          visibleOnly: false,
          showPins: false,
          activeLandmarkName: null,
          sliderId: "concept-slider-no-pins",
          onChangeViewMode: () => {},
          onChangeSeaMix: () => {},
          onTogglePins: () => {},
          onToggleVisibleOnly: () => {},
          onFocusLandmark: () => {},
          onSelectLandmark: () => {},
        }),
      );
      expect(pinsOffHtml).toContain("/ResoWorld/maps/viewshed/spot-sumiyoshi-hakata/concept-5m.webp");
      expect(pinsOffHtml).not.toContain("<svg");
      expect(pinsOffHtml).not.toContain("data-viewshed-pin=");
      expect(pinsOffHtml).not.toContain('data-viewshed-filter="visible"');
    } finally {
      if (prevBasePath === undefined) {
        delete process.env.NEXT_PUBLIC_BASE_PATH;
      } else {
        process.env.NEXT_PUBLIC_BASE_PATH = prevBasePath;
      }
    }
  });

  it("omits concept mode button and defaults/falls back to diorama with sea-level slider when paleoConcept is absent", () => {
    const mizuki = resolveViewshedForSpot("spot-mizuki-fortification")!;
    const spotWithoutConcept = { ...mizuki, paleoConcept: undefined };
    expect(hasPaleoConceptForSpot(spotWithoutConcept)).toBe(false);
    expect(resolveInitialViewshedViewMode(spotWithoutConcept)).toBe("diorama");

    const html = renderToStaticMarkup(
      createElement(PaleoViewshedCardView, {
        spot: spotWithoutConcept,
        viewMode: "concept",
        seaMix: 1,
        visibleOnly: false,
        showPins: true,
        activeLandmarkName: null,
        sliderId: "fallback-slider",
        onChangeViewMode: () => {},
        onChangeSeaMix: () => {},
        onTogglePins: () => {},
        onToggleVisibleOnly: () => {},
        onFocusLandmark: () => {},
        onSelectLandmark: () => {},
      }),
    );

    expect(html).not.toContain('data-viewshed-mode="concept"');
    expect(html).not.toContain('data-testid="paleo-viewshed-concept-bar"');
    expect(html).toContain("/maps/viewshed/spot-mizuki-fortification/diorama-5m.webp");
    expect(html).toContain('type="range"');
    expect(html).toContain("<svg");
  });
});
