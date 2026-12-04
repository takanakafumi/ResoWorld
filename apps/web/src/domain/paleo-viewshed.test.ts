import fs from "node:fs";
import path from "node:path";
import { createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import {
  PALEO_VIEWSHED_MANIFEST,
  filterViewshedLandmarks,
  resolveViewshedForSpot,
  resolveViewshedScenarioPair,
} from "./paleo-viewshed";
import {
  PaleoViewshedCard,
  PaleoViewshedCardView,
} from "@/app/review/paleo-viewshed-card";

function collectElements(
  node: ReactNode,
  predicate: (props: Record<string, unknown>, type: unknown) => boolean,
  acc: Array<{ type: unknown; props: Record<string, unknown> }> = [],
): Array<{ type: unknown; props: Record<string, unknown> }> {
  if (Array.isArray(node)) {
    for (const child of node) collectElements(child, predicate, acc);
    return acc;
  }
  if (!isValidElement(node)) return acc;
  const props = (node.props ?? {}) as Record<string, unknown>;
  if (predicate(props, node.type)) {
    acc.push({ type: node.type, props });
  }
  if ("children" in props) {
    collectElements(props.children as ReactNode, predicate, acc);
  }
  return acc;
}

describe("Paleo Viewshed (Plan B) Domain & UI Integration Invariants", () => {
  const datasetSpotIds = new Set(
    (publishedDataset as { atlas: { spots: Array<{ id: string }> } }).atlas.spots.map(
      (spot) => spot.id,
    ),
  );
  const publicRoot = path.resolve(__dirname, "../../public");

  it("1. Referential integrity: spotOrder, spotsById, and all targetSpotId values exist in published-review-dataset.json", () => {
    const manifestSpotIds = Object.keys(PALEO_VIEWSHED_MANIFEST.spotsById);
    expect(PALEO_VIEWSHED_MANIFEST.spotOrder.length).toBeGreaterThanOrEqual(2);
    expect(PALEO_VIEWSHED_MANIFEST.spotOrder).toEqual(manifestSpotIds);

    for (const spotId of PALEO_VIEWSHED_MANIFEST.spotOrder) {
      expect(
        datasetSpotIds.has(spotId),
        `Manifest spotId "${spotId}" must exist in published-review-dataset.json`,
      ).toBe(true);

      const entry = PALEO_VIEWSHED_MANIFEST.spotsById[spotId]!;
      expect(entry.spotId).toBe(spotId);
      expect(resolveViewshedForSpot(spotId)).toBe(entry);

      for (const landmark of [...entry.eyeLandmarks, ...entry.dioramaLandmarks]) {
        if (landmark.targetSpotId) {
          expect(
            datasetSpotIds.has(landmark.targetSpotId),
            `Landmark targetSpotId "${landmark.targetSpotId}" in "${spotId}" must exist in atlas.spots`,
          ).toBe(true);
        }
      }
    }
  });

  it("2. Asset existence & WebP integrity: every scenario eyeUrl and dioramaUrl exists in public/ and is non-empty", () => {
    for (const spotId of PALEO_VIEWSHED_MANIFEST.spotOrder) {
      const spot = PALEO_VIEWSHED_MANIFEST.spotsById[spotId]!;
      const pair = resolveViewshedScenarioPair(spot);
      expect(pair, `Spot ${spotId} must resolve a scenario pair`).not.toBeNull();
      expect(pair!.baseScenario.seaLevelM).toBeLessThanOrEqual(
        pair!.elevatedScenario.seaLevelM,
      );

      for (const scenario of spot.scenarios) {
        for (const relUrl of [scenario.eyeUrl, scenario.dioramaUrl]) {
          expect(relUrl.startsWith("/maps/viewshed/"), `URL must be site-relative: ${relUrl}`).toBe(
            true,
          );
          expect(relUrl.endsWith(".webp"), `URL must reference .webp: ${relUrl}`).toBe(true);
          const absAssetPath = path.join(publicRoot, relUrl.replace(/^\//, ""));
          expect(fs.existsSync(absAssetPath), `Missing WebP asset: ${absAssetPath}`).toBe(true);
          const stat = fs.statSync(absAssetPath);
          expect(stat.size, `Empty WebP asset: ${absAssetPath}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("3. No local absolute paths leaked in viewshed-manifest.json (Rule 19)", () => {
    const serialized = JSON.stringify(PALEO_VIEWSHED_MANIFEST);
    expect(serialized).not.toMatch(/[A-Za-z]:\\\\|\/Users\/|\/home\//);
  });

  it("4. O(1) lookup returns null and PaleoViewshedCard renders nothing for unregistered spotId (Rule 4)", () => {
    expect(resolveViewshedForSpot("unknown-spot-id")).toBeNull();
    expect(resolveViewshedForSpot("toString")).toBeNull();

    const html = renderToStaticMarkup(
      createElement(PaleoViewshedCard, { spotId: "unknown-spot-id" }),
    );
    expect(html).toBe("");
  });

  it("5. PaleoViewshedCard defaults to diorama mode with SVG rays, supports eye mode switch, and prefixes basePath images", () => {
    const kashiiSpot = resolveViewshedForSpot("spot-kashii-gu")!;
    expect(kashiiSpot).not.toBeNull();

    const prevBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
    process.env.NEXT_PUBLIC_BASE_PATH = "/ResoWorld";
    try {
      const defaultDioramaHtml = renderToStaticMarkup(
        createElement(PaleoViewshedCard, { spotId: "spot-kashii-gu" }),
      );
      expect(defaultDioramaHtml).toContain("香椎宮からの古代視界");
      expect(defaultDioramaHtml).toContain("aspect-ratio:1280 / 720");
      expect(defaultDioramaHtml).toContain("/ResoWorld/maps/viewshed/spot-kashii-gu/diorama-0m.webp");
      expect(defaultDioramaHtml).toContain("/ResoWorld/maps/viewshed/spot-kashii-gu/diorama-5m.webp");
      expect(defaultDioramaHtml).toContain("<svg");
      expect(defaultDioramaHtml).toContain("<line");
      expect(defaultDioramaHtml).toContain(PALEO_VIEWSHED_MANIFEST.source);
      expect(defaultDioramaHtml).toContain(PALEO_VIEWSHED_MANIFEST.sourceUrl);
      expect(defaultDioramaHtml).toContain(PALEO_VIEWSHED_MANIFEST.warning);

      const eyeHtml = renderToStaticMarkup(
        createElement(PaleoViewshedCardView, {
          spot: kashiiSpot,
          viewMode: "eye",
          seaMix: 1,
          visibleOnly: false,
          activeLandmarkName: null,
          sliderId: "test-slider",
          onChangeViewMode: () => {},
          onChangeSeaMix: () => {},
          onToggleVisibleOnly: () => {},
          onFocusLandmark: () => {},
          onSelectLandmark: () => {},
        }),
      );
      expect(eyeHtml).toContain("aspect-ratio:1440 / 600");
      expect(eyeHtml).toContain("/ResoWorld/maps/viewshed/spot-kashii-gu/eye-5m.webp");
      expect(eyeHtml).not.toContain("<svg");
    } finally {
      if (prevBasePath === undefined) {
        delete process.env.NEXT_PUBLIC_BASE_PATH;
      } else {
        process.env.NEXT_PUBLIC_BASE_PATH = prevBasePath;
      }
    }
  });

  it("6. All three workspace spot inspectors (Overview, Stratum, and Lens) mount PaleoViewshedCard symmetrically", () => {
    const reviewDir = path.resolve(__dirname, "../app/review");
    for (const inspectorFile of [
      "atlas-spot-inspector.tsx",
      "atlas-map-inspector.tsx",
      "stratum-map-inspector.tsx",
    ]) {
      const content = fs.readFileSync(path.join(reviewDir, inspectorFile), "utf8");
      expect(
        content,
        `${inspectorFile} must render <PaleoViewshedCard /> for tri-mode symmetry`,
      ).toContain("<PaleoViewshedCard");
    }
  });

  it("7. Filtering and clicking landmarks dispatches onSelectSpot(targetSpotId) and respects obstructed filter", () => {
    const usaSpot = resolveViewshedForSpot("usa-jingu")!;
    const allEye = filterViewshedLandmarks(usaSpot.eyeLandmarks, false);
    const visibleOnlyEye = filterViewshedLandmarks(usaSpot.eyeLandmarks, true);
    expect(visibleOnlyEye.length).toBeGreaterThan(0);
    expect(visibleOnlyEye.length).toBeLessThan(allEye.length);
    expect(visibleOnlyEye.every((lm) => lm.visible)).toBe(true);

    const kashiiSpot = resolveViewshedForSpot("spot-kashii-gu")!;
    const onSelectSpot = vi.fn();

    const tree = PaleoViewshedCardView({
      spot: kashiiSpot,
      viewMode: "eye",
      seaMix: 1,
      visibleOnly: false,
      activeLandmarkName: null,
      sliderId: "test-slider",
      onChangeViewMode: () => {},
      onChangeSeaMix: () => {},
      onToggleVisibleOnly: () => {},
      onFocusLandmark: () => {},
      onSelectLandmark: (lm) => {
        if (lm.targetSpotId) onSelectSpot(lm.targetSpotId);
      },
    });

    const targetPinButtons = collectElements(
      tree,
      (props, type) =>
        type === "button" && props["data-viewshed-target-spot"] === "spot-shikaumi-jinja",
    );
    expect(targetPinButtons.length).toBeGreaterThanOrEqual(1);

    const onClick = targetPinButtons[0]!.props.onClick as (ev: {
      stopPropagation: () => void;
    }) => void;
    onClick({ stopPropagation: () => {} });

    expect(onSelectSpot).toHaveBeenCalledTimes(1);
    expect(onSelectSpot).toHaveBeenCalledWith("spot-shikaumi-jinja");
  });
});
