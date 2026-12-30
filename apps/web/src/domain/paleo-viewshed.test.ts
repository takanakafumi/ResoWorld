import fs from "node:fs";
import path from "node:path";
import { createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import {
  PALEO_VIEWSHED_MANIFEST,
  filterViewshedLandmarks,
  hasViewshedForSpot,
  resolveViewshedForSpot,
  resolveViewshedScenarioPair,
  resolveViewshedTourNav,
} from "./paleo-viewshed";
import { partitionUnifiedMarkers, shouldShowGhostDotViewshedBadge } from "@/domain/map/ghost-dots";
import { projectMapMarkers, shouldShowMarkerViewshedBadge } from "@/domain/map/markers";
import { buildFieldSearchIndex, searchFieldTargets } from "@/domain/map/field-search";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import {
  PaleoViewshedCard,
  PaleoViewshedCardView,
} from "@/app/review/paleo-viewshed-card";
import { MapFieldSearchDrawer } from "@/app/review/map-field-search-drawer";
import { AtlasMapHeaderToolbar, AtlasMapLegend } from "@/app/review/atlas-map-chrome";
import { projectArtifactOverlay } from "@/domain/archaeology/artifact-projection";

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

      if (spot.paleoConcept) {
        const conceptUrl = spot.paleoConcept.dioramaUrl;
        expect(conceptUrl.startsWith("/maps/viewshed/"), `Concept URL must be site-relative: ${conceptUrl}`).toBe(true);
        expect(conceptUrl.endsWith(".webp"), `Concept URL must reference .webp: ${conceptUrl}`).toBe(true);
        const absConceptPath = path.join(publicRoot, conceptUrl.replace(/^\//, ""));
        expect(fs.existsSync(absConceptPath), `Missing concept WebP asset: ${absConceptPath}`).toBe(true);
        const stat = fs.statSync(absConceptPath);
        expect(stat.size, `Empty concept WebP asset: ${absConceptPath}`).toBeGreaterThan(0);
        if (spot.paleoConcept.dioramaBytes !== undefined) {
          expect(spot.paleoConcept.dioramaBytes, `Concept byte mismatch: ${conceptUrl}`).toBe(stat.size);
        }
      }
    }

    // Issue #80: Karatsu/Kagamiyama, Nagoya Castle, and Tomonoura must all be registered with geometry-locked paleoConcept
    for (const newSpotId of [
      "spot-kagamiyama-jinja",
      "spot-nagoya-castle-ruins",
      "spot-import-dcb38264",
    ]) {
      const entry = resolveViewshedForSpot(newSpotId);
      expect(entry, `Expected Issue #80 viewshed for ${newSpotId}`).not.toBeNull();
      expect(entry?.paleoConcept?.dioramaUrl).toBe(`/maps/viewshed/${newSpotId}/concept-5m.webp`);
      expect(entry?.observer.dioramaProj.inFrame).toBe(true);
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

  it("5. PaleoViewshedCard defaults to ancient concept with SVG rays/pins ON when available, supports diorama & eye modes, and prefixes basePath images", () => {
    const kashiiSpot = resolveViewshedForSpot("spot-kashii-gu")!;
    expect(kashiiSpot).not.toBeNull();

    const prevBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
    process.env.NEXT_PUBLIC_BASE_PATH = "/ResoWorld";
    try {
      const defaultHtml = renderToStaticMarkup(
        createElement(PaleoViewshedCard, { spotId: "spot-kashii-gu" }),
      );
      expect(defaultHtml).toContain("香椎宮からの古代視界");
      expect(defaultHtml).toContain("aspect-ratio:1280 / 720");
      expect(defaultHtml).toContain("/ResoWorld/maps/viewshed/spot-kashii-gu/concept-5m.webp");
      expect(defaultHtml).toContain("<svg");
      expect(defaultHtml).toContain("<line");
      expect(defaultHtml).toContain(PALEO_VIEWSHED_MANIFEST.source);
      expect(defaultHtml).toContain(PALEO_VIEWSHED_MANIFEST.sourceUrl);
      expect(defaultHtml).toContain(PALEO_VIEWSHED_MANIFEST.warning);

      const dioramaHtml = renderToStaticMarkup(
        createElement(PaleoViewshedCardView, {
          spot: kashiiSpot,
          viewMode: "diorama",
          seaMix: 1,
          visibleOnly: false,
          activeLandmarkName: null,
          sliderId: "test-diorama-slider",
          onChangeViewMode: () => {},
          onChangeSeaMix: () => {},
          onToggleVisibleOnly: () => {},
          onFocusLandmark: () => {},
          onSelectLandmark: () => {},
        }),
      );
      expect(dioramaHtml).toContain("/ResoWorld/maps/viewshed/spot-kashii-gu/diorama-0m.webp");
      expect(dioramaHtml).toContain("/ResoWorld/maps/viewshed/spot-kashii-gu/diorama-5m.webp");
      expect(dioramaHtml).toContain("<svg");
      expect(dioramaHtml).toContain("<line");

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

  it("8. Marks viewshed spots on map markers and isolates them cleanly via natureFilter 'viewshed_only'", () => {
    expect(hasViewshedForSpot("spot-kashii-gu")).toBe(true);
    expect(hasViewshedForSpot("usa-jingu")).toBe(true);
    expect(hasViewshedForSpot("unknown-spot-id")).toBe(false);

    const spots = (publishedDataset as { atlas: { spots: ReviewAtlasSpot[] } }).atlas.spots;
    const markersAll = projectMapMarkers({
      spots,
      suggestions: [],
      natureFilter: "all",
    });

    const kashiiMarker = markersAll.find((m) => m.id === "spot-kashii-gu");
    const nonViewshedMarker = markersAll.find((m) => !PALEO_VIEWSHED_MANIFEST.spotOrder.includes(m.id));
    expect(kashiiMarker?.hasViewshed).toBe(true);
    expect(kashiiMarker?.title).toContain("🏔️ 3D視界あり");
    expect(nonViewshedMarker?.hasViewshed).toBe(false);

    // Wide-zoom overview ghost dots carry hasViewshed so Canvas renders 3D ring + pill tag even before zooming in
    const wideOverviewPartition = partitionUnifiedMarkers(markersAll, {
      mode: "overview",
      zoom: 7.5,
      bounds: { west: 128.5, south: 31.0, east: 136.0, north: 36.0 },
    });
    const wideViewshedDots = wideOverviewPartition.ghostDots.filter((d) => d.hasViewshed);
    expect(wideViewshedDots.map((d) => d.id).sort()).toEqual(
      [...PALEO_VIEWSHED_MANIFEST.spotOrder].sort(),
    );

    // Filter to viewshed_only: only viewshed spots remain visible
    const markersFiltered = projectMapMarkers({
      spots,
      suggestions: [],
      natureFilter: "viewshed_only",
    });
    const visibleIds = markersFiltered.filter((m) => m.isVisible).map((m) => m.id);
    expect(visibleIds.sort()).toEqual([...PALEO_VIEWSHED_MANIFEST.spotOrder].sort());

    // When promoteFilteredMarkers is true in overview wide zoom, viewshed markers stay DOM pills instead of Canvas dots
    const partitioned = partitionUnifiedMarkers(markersFiltered, {
      mode: "overview",
      zoom: 7.5,
      bounds: { west: 128.5, south: 31.0, east: 136.0, north: 36.0 },
      promoteFilteredMarkers: true,
    });
    expect(
      partitioned.domMarkers.filter((m) => m.isVisible).map((m) => m.id).sort(),
    ).toEqual([...PALEO_VIEWSHED_MANIFEST.spotOrder].sort());
    expect(partitioned.ghostDots.some((d) => PALEO_VIEWSHED_MANIFEST.spotOrder.includes(d.id))).toBe(false);
  });

  it("9. Field search indexes viewshed spots, filters via 'viewshed', and renders search drawer badges", () => {
    const spots = (publishedDataset as { atlas: { spots: ReviewAtlasSpot[] } }).atlas.spots;
    const index = buildFieldSearchIndex(spots, []);

    const filtered = searchFieldTargets(index, {
      query: "",
      filter: "viewshed",
      origin: null,
    });
    expect(filtered.map((item) => item.id).sort()).toEqual(
      [...PALEO_VIEWSHED_MANIFEST.spotOrder].sort(),
    );
    expect(filtered.every((item) => item.hasViewshed)).toBe(true);

    const byKeyword = searchFieldTargets(index, {
      query: "古代視界",
      filter: "all",
      origin: null,
    });
    expect(byKeyword.map((item) => item.id)).toEqual(
      expect.arrayContaining(PALEO_VIEWSHED_MANIFEST.spotOrder),
    );

    const drawerHtml = renderToStaticMarkup(
      createElement(MapFieldSearchDrawer, {
        query: "",
        filter: "viewshed",
        originSource: "map-center",
        locatingStatus: "idle",
        results: filtered,
        selectedSpotId: "",
        onQueryChange: () => {},
        onFilterChange: () => {},
        onRequestGps: () => {},
        onSelectResult: () => {},
        onClose: () => {},
      }),
    );
    expect(drawerHtml).toContain("🏔️ 3D視界");
    expect(drawerHtml).toContain("🏔️ 3D");
    expect(drawerHtml).toContain('data-viewshed-badge="true"');
    expect(drawerHtml).toContain("香椎宮");
    expect(drawerHtml).toContain("宇佐神宮");
  });

  it("10. AtlasMapHeaderToolbar renders the 3D表示 ON/OFF toggle button with viewshed spot count and aria-pressed state", () => {
    const commonProps = {
      classes: {
        panelHeader: "panelHeader",
        panelIndex: "panelIndex",
        connectionLayerButton: "connectionLayerButton",
      },
      connectionVisibility: { itinerary: false, lens: true },
      onChangeConnectionVisibility: () => {},
      connectionCounts: { itinerary: 0, lens: 0 },
      isStratumMode: false,
      suggestionCount: 1,
      suggestionsVisible: true,
      onToggleSuggestions: () => {},
      viewshedCount: PALEO_VIEWSHED_MANIFEST.spotOrder.length,
      onToggleViewshedBadges: () => {},
      paleoVisible: false,
      paleoThreshold: 5 as const,
      onChangePaleo: () => {},
      activeArtifactOverlay: "none" as const,
      onChangeArtifactOverlay: () => {},
      natureFilter: "all" as const,
      natureCounts: {
        all: 210,
        weighted_core: 21,
        complex_only: 66,
        complex_count: 17,
        ancient_confirmed: 44,
        museums_only: 5,
        candidates_only: 1,
        viewshed_only: PALEO_VIEWSHED_MANIFEST.spotOrder.length,
      },
      onChangeNatureFilter: () => {},
    };

    const htmlOn = renderToStaticMarkup(
      createElement(AtlasMapHeaderToolbar, { ...commonProps, viewshedBadgesVisible: true }),
    );
    expect(htmlOn).toContain('data-variant="viewshed"');
    expect(htmlOn).toContain('aria-pressed="true"');
    expect(htmlOn).toContain("3D表示");

    const legendHtml = renderToStaticMarkup(
      createElement(AtlasMapLegend, {
        classes: commonProps.classes,
        paleoVisible: false,
        paleoThreshold: 5,
        isArtifactOverlayActive: false,
        artifactLegendScene: projectArtifactOverlay("none", null),
        activeAreaZoneCount: 0,
        hasAreaConnections: false,
        mapConnections: [],
      }),
    );
    expect(legendHtml).toContain("3D視界あり");

    const htmlOff = renderToStaticMarkup(
      createElement(AtlasMapHeaderToolbar, { ...commonProps, viewshedBadgesVisible: false }),
    );
    expect(htmlOff).toContain('aria-pressed="false"');
  });

  it("11. Collapsed dot CSS override keeps 3D badge visible even when atlas.module.css hides children under data-connected=false", () => {
    const cssPath = path.resolve(__dirname, "../app/review/map-viewshed-badge.module.css");
    const css = fs.readFileSync(cssPath, "utf8");
    expect(css).toContain(
      '.mapViewshedMarker[data-connected="false"]:not([data-active="true"]):not(:hover) > .mapViewshedBadge',
    );
    expect(css).toMatch(/display:\s*inline-flex\s*!important/);
    expect(css).toMatch(/position:\s*absolute/);
  });

  it("12. Tour navigation (O(1)) wraps circularly across all viewshed spots and wires prev/next/select/expand actions", () => {
    expect(resolveViewshedTourNav("unknown-spot-id")).toBeNull();
    expect(resolveViewshedTourNav("toString")).toBeNull();

    const firstId = PALEO_VIEWSHED_MANIFEST.spotOrder[0]!;
    const lastId = PALEO_VIEWSHED_MANIFEST.spotOrder[PALEO_VIEWSHED_MANIFEST.spotOrder.length - 1]!;
    const firstNav = resolveViewshedTourNav(firstId)!;
    const lastNav = resolveViewshedTourNav(lastId)!;

    expect(firstNav.currentIndex).toBe(0);
    expect(firstNav.total).toBe(PALEO_VIEWSHED_MANIFEST.spotOrder.length);
    expect(firstNav.prevSpotId).toBe(lastId);
    expect(lastNav.nextSpotId).toBe(firstId);

    const kashiiSpot = resolveViewshedForSpot(firstId)!;
    const html = renderToStaticMarkup(
      createElement(PaleoViewshedCard, { spotId: firstId, onSelectSpot: () => {} }),
    );
    expect(html).toContain('data-viewshed-expand="true"');
    expect(html).toContain('data-testid="paleo-viewshed-tour"');
    expect(html).toContain('data-viewshed-tour="prev"');
    expect(html).toContain('data-viewshed-tour="next"');

    const onSelectSpot = vi.fn();
    const onOpenLightbox = vi.fn();
    const tree = PaleoViewshedCardView({
      spot: kashiiSpot,
      viewMode: "diorama",
      seaMix: 1,
      visibleOnly: false,
      activeLandmarkName: null,
      sliderId: "tour-slider",
      tourNav: firstNav,
      onNavigateSpot: onSelectSpot,
      onOpenLightbox,
      onChangeViewMode: () => {},
      onChangeSeaMix: () => {},
      onToggleVisibleOnly: () => {},
      onFocusLandmark: () => {},
      onSelectLandmark: () => {},
    });

    const nextBtn = collectElements(
      tree,
      (props, type) => type === "button" && props["data-viewshed-tour"] === "next",
    )[0]!;
    (nextBtn.props.onClick as (ev: { stopPropagation: () => void }) => void)({
      stopPropagation: () => {},
    });
    expect(onSelectSpot).toHaveBeenCalledWith(firstNav.nextSpotId);

    const expandBtn = collectElements(
      tree,
      (props, type) => type === "button" && props["data-viewshed-expand"] === "true",
    )[0]!;
    (expandBtn.props.onClick as (ev: { stopPropagation: () => void }) => void)({
      stopPropagation: () => {},
    });
    expect(onOpenLightbox).toHaveBeenCalledTimes(1);
  });

  it("13. Landmark hover/leave syncs targetSpotId to 2D map hover highlights symmetrically across all 3 inspectors", () => {
    const kashiiSpot = resolveViewshedForSpot("spot-kashii-gu")!;
    const hovered: Array<readonly string[]> = [];

    const tree = PaleoViewshedCardView({
      spot: kashiiSpot,
      viewMode: "diorama",
      seaMix: 1,
      visibleOnly: false,
      activeLandmarkName: null,
      sliderId: "hover-slider",
      onChangeViewMode: () => {},
      onChangeSeaMix: () => {},
      onToggleVisibleOnly: () => {},
      onFocusLandmark: (name) => {
        const lm = kashiiSpot.dioramaLandmarks.find((item) => item.name === name);
        hovered.push(lm?.targetSpotId ? [lm.targetSpotId] : []);
      },
      onLeaveLandmark: () => hovered.push([]),
      onSelectLandmark: () => {},
    });

    const targetPin = collectElements(
      tree,
      (props, type) =>
        type === "button" && props["data-viewshed-target-spot"] === "spot-shikaumi-jinja",
    )[0]!;
    (targetPin.props.onMouseEnter as () => void)();
    (targetPin.props.onMouseLeave as () => void)();
    expect(hovered).toEqual([["spot-shikaumi-jinja"], []]);

    const reviewDir = path.resolve(__dirname, "../app/review");
    for (const file of [
      "atlas-spot-inspector.tsx",
      "atlas-map-inspector.tsx",
      "stratum-map-inspector.tsx",
      "atlas-workspace.tsx",
    ]) {
      const content = fs.readFileSync(path.join(reviewDir, file), "utf8");
      expect(content, `${file} must wire onHoverSpotIds`).toContain("onHoverSpotIds");
    }
  });

  it("14. Lightbox uses native <dialog> (showModal, closedby='any', h1 aria-labelledby, backdrop overscroll guard) and workspace guards Escape", () => {
    const reviewDir = path.resolve(__dirname, "../app/review");
    const tsx = fs.readFileSync(path.join(reviewDir, "paleo-viewshed-lightbox.tsx"), "utf8");
    const css = fs.readFileSync(path.join(reviewDir, "paleo-viewshed-lightbox.module.css"), "utf8");
    const workspace = fs.readFileSync(path.join(reviewDir, "atlas-workspace.tsx"), "utf8");

    expect(tsx).toContain("<dialog");
    expect(tsx).toContain("showModal()");
    expect(tsx).toContain('closedby: "any"');
    expect(tsx).toContain("closedBy");
    expect(tsx).toContain("dialog.returnValue = \"\"");
    expect(tsx).toContain("<h1");
    expect(tsx).toContain("aria-labelledby=");
    expect(tsx).not.toContain('role="dialog"');
    expect(tsx).not.toContain("aria-modal");

    expect(css).toContain(":modal");
    expect(css).toContain("::backdrop");
    expect(css).toMatch(/overscroll-behavior:\s*contain/);
    expect(css).toMatch(/overflow:\s*hidden/);
    expect(css).not.toMatch(/^\.lightboxDialog\s*\{[^}]*display:/m);
    expect(css).toContain(".lightboxDialog[open]");

    expect(workspace).toContain('document.querySelector("dialog[open]")');
  });

  it("15. Restricts 3D map badges (Canvas & DOM) exclusively to active/valid spots in LENS, STRATUM, and OVERVIEW", () => {
    const spots = (publishedDataset as { atlas: { spots: ReviewAtlasSpot[] } }).atlas.spots;

    // 1. LENS mode: topic-inside viewshed spots show 3D badge, while topic-outside ghost dots suppress 3D badge (both Canvas & DOM)
    const lensMarkers = projectMapMarkers({
      spots,
      suggestions: [],
      topicScope: {
        spotIds: new Set(["spot-kashii-gu", "usa-jingu"]),
        suggestionIds: new Set<string>(),
      },
      natureFilter: "all",
    });

    const lensPartition = partitionUnifiedMarkers(lensMarkers, {
      mode: "lens-topic",
    });

    for (const insideId of ["spot-kashii-gu", "usa-jingu"]) {
      const domMarker = lensPartition.domMarkers.find((m) => m.id === insideId);
      expect(domMarker, `${insideId} must remain in domMarkers`).toBeDefined();
      expect(domMarker?.isGhost).toBe(false);
      expect(domMarker?.title).toContain("3D視界あり");
      expect(shouldShowMarkerViewshedBadge(domMarker!, true)).toBe(true);
      expect(shouldShowMarkerViewshedBadge(domMarker!, false)).toBe(false);
    }

    const expectedOutsideIds = PALEO_VIEWSHED_MANIFEST.spotOrder.filter(
      (id) => id !== "spot-kashii-gu" && id !== "usa-jingu",
    );
    expect(expectedOutsideIds.length).toBeGreaterThanOrEqual(4);
    for (const outsideId of expectedOutsideIds) {
      const ghostDot = lensPartition.ghostDots.find((d) => d.id === outsideId);
      expect(ghostDot, `${outsideId} must be offloaded to ghostDots`).toBeDefined();
      expect(ghostDot?.variant).toBe("ghost");
      expect(ghostDot?.hasViewshed).toBe(false);
      expect(shouldShowGhostDotViewshedBadge(ghostDot!, true)).toBe(false);
      // Even if a spot marker explicitly retained hasViewshed, isGhost suppresses title & badge
      const rawMarker = lensMarkers.find((m) => m.id === outsideId)!;
      expect(rawMarker.isGhost).toBe(true);
      expect(rawMarker.title).not.toContain("3D視界あり");
      expect(shouldShowMarkerViewshedBadge(rawMarker, true)).toBe(false);
    }

    // Even when a topic-outside ghost spot is temporarily clicked/focused, isGhost stays true so no 3D badge leaks
    const clickedGhostMarkers = projectMapMarkers({
      spots,
      suggestions: [],
      selectedSpotId: "spot-import-3048de44",
      topicScope: {
        spotIds: new Set(["spot-kashii-gu", "usa-jingu"]),
        suggestionIds: new Set<string>(),
      },
      natureFilter: "all",
    });
    const clickedGhostMarker = clickedGhostMarkers.find((m) => m.id === "spot-import-3048de44")!;
    expect(clickedGhostMarker.isGhost).toBe(true);
    expect(clickedGhostMarker.isActive).toBe(true);
    expect(shouldShowMarkerViewshedBadge(clickedGhostMarker, true)).toBe(false);

    // Defense-in-depth on Canvas badge helper even if variant="ghost" somehow carried hasViewshed=true
    expect(
      shouldShowGhostDotViewshedBadge({ variant: "ghost", hasViewshed: true }, true),
    ).toBe(false);

    // 2. STRATUM mode: matching stratum spot shows 3D badge; dimmed 0-layer spot suppresses unless explicitly active
    const stratumCounts = new Map<string, number>([["spot-kashii-gu", 3]]);
    const stratumMarkers = projectMapMarkers({
      spots,
      suggestions: [],
      stratumCountBySpotId: stratumCounts,
      natureFilter: "all",
    });
    const kashiiStratum = stratumMarkers.find((m) => m.id === "spot-kashii-gu")!;
    const usaDimmedStratum = stratumMarkers.find((m) => m.id === "usa-jingu")!;
    expect(shouldShowMarkerViewshedBadge(kashiiStratum, true)).toBe(true);
    expect(usaDimmedStratum.stratumCount).toBe(0);
    expect(usaDimmedStratum.isActive).toBe(false);
    expect(shouldShowMarkerViewshedBadge(usaDimmedStratum, true)).toBe(false);

    const usaSelectedInStratum = projectMapMarkers({
      spots,
      suggestions: [],
      selectedSpotId: "usa-jingu",
      stratumCountBySpotId: stratumCounts,
      natureFilter: "all",
    }).find((m) => m.id === "usa-jingu")!;
    expect(usaSelectedInStratum.isActive).toBe(true);
    expect(shouldShowMarkerViewshedBadge(usaSelectedInStratum, true)).toBe(true);

    // 3. OVERVIEW mode: wide-zoom Canvas dots and close-zoom DOM pins retain 3D badges when active
    const overviewMarkers = projectMapMarkers({
      spots,
      suggestions: [],
      natureFilter: "all",
    });
    const wideOverviewPartition = partitionUnifiedMarkers(overviewMarkers, {
      mode: "overview",
      zoom: 7.5,
      bounds: { west: 128.5, south: 31.0, east: 136.0, north: 36.0 },
    });
    const activeOverviewDots = wideOverviewPartition.ghostDots.filter((d) =>
      shouldShowGhostDotViewshedBadge(d, true),
    );
    expect(activeOverviewDots.map((d) => d.id).sort()).toEqual(
      [...PALEO_VIEWSHED_MANIFEST.spotOrder].sort(),
    );
    expect(
      wideOverviewPartition.ghostDots.some((d) => shouldShowGhostDotViewshedBadge(d, false)),
    ).toBe(false);

    const kashiiOverviewDom = overviewMarkers.find((m) => m.id === "spot-kashii-gu")!;
    expect(shouldShowMarkerViewshedBadge(kashiiOverviewDom, true)).toBe(true);

    // 4. Static wiring integrity: Canvas overlay & DOM markers both enforce the SSOT predicates
    const reviewDir = path.resolve(__dirname, "../app/review");
    const overlaySrc = fs.readFileSync(path.join(reviewDir, "use-ghost-dot-overlay.ts"), "utf8");
    const markersHookSrc = fs.readFileSync(path.join(reviewDir, "use-map-markers.ts"), "utf8");
    expect(overlaySrc).toContain("shouldShowGhostDotViewshedBadge(");
    expect(overlaySrc).not.toMatch(/showViewshed\s*&&\s*dot\.hasViewshed/);
    expect(markersHookSrc).toContain("shouldShowMarkerViewshedBadge(");
  });
});
