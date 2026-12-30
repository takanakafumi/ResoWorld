import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { MapConnectionProjection } from "@/domain/map/connections";
import { hasVisibleAreaConnections } from "./use-connection-lines";
import { buildHistoricalLabelSignature } from "./use-historical-overlay";

describe("Map Pan/Zoom Performance Invariants (Issue #53 Phase 1+2)", () => {
  it("isolates per-frame pan/zoom projection hooks out of AtlasMap into encapsulated overlay components", () => {
    const atlasMapSrc = fs.readFileSync(path.resolve(__dirname, "atlas-map.tsx"), "utf-8");
    const mapLibreHookSrc = fs.readFileSync(
      path.resolve(__dirname, "use-maplibre-instance.ts"),
      "utf-8",
    );

    expect(atlasMapSrc).not.toContain("useConnectionLines(");
    expect(atlasMapSrc).not.toContain("useHistoricalOverlay(");
    expect(atlasMapSrc).not.toContain("useArtifactOverlay(");
    expect(atlasMapSrc).toContain("useMapLibreInstance(");

    // Ensure movestart/moveend direct DOM data-moving throttling & hover suppression exist
    expect(mapLibreHookSrc).toContain('setAttribute("data-moving", "true")');
    expect(mapLibreHookSrc).toContain('removeAttribute("data-moving")');
    expect(mapLibreHookSrc).toContain("isMapMovingRef.current");

    const cssSrc = fs.readFileSync(path.resolve(__dirname, "atlas.module.css"), "utf-8");
    expect(cssSrc).toContain('.mapLibreShell[data-moving="true"]');
  });

  it("ensures useAreaZoneOverlay and useSanctuaryComplexOverlay only bind render + resize (no redundant move/zoom redraws)", () => {
    for (const fileName of ["use-area-zone-overlay.ts", "use-sanctuary-complex-overlay.ts"]) {
      const overlaySrc = fs.readFileSync(path.resolve(__dirname, fileName), "utf-8");
      expect(overlaySrc).toContain('map.on("render", draw)');
      expect(overlaySrc).toContain('map.on("resize", draw)');
      expect(overlaySrc).not.toContain('map.on("move", draw)');
      expect(overlaySrc).not.toContain('map.on("zoom", draw)');
    }
  });

  it("ensures useArtifactOverlay memoizes projectArtifactOverlay to prevent listener teardown cascades", () => {
    const artifactHookSrc = fs.readFileSync(
      path.resolve(__dirname, "use-artifact-overlay.ts"),
      "utf-8",
    );
    expect(artifactHookSrc).toMatch(/useMemo\(\s*\(\)\s*=>\s*projectArtifactOverlay/);
  });

  it("produces stable signatures for historical overlay labels so pan frames never recreate label DOM", () => {
    const frameA = [
      {
        id: "lbl-mizuki",
        label: "水城大土塁",
        sublabel: "664年",
        category: "barrier" as const,
        color: "#ef4444",
        longitude: 130.4995,
        latitude: 33.5108,
      },
    ];
    const frameB = frameA.map((item) => ({ ...item }));
    expect(buildHistoricalLabelSignature(frameA)).toBe(buildHistoricalLabelSignature(frameB));

    const zoomedInFrame = [
      ...frameB,
      {
        id: "lbl-west-kando",
        label: "西門官道",
        sublabel: undefined,
        category: "route-primary" as const,
        color: "#38bdf8",
        longitude: 130.435,
        latitude: 33.554,
      },
    ];
    expect(buildHistoricalLabelSignature(zoomedInFrame)).not.toBe(
      buildHistoricalLabelSignature(frameA),
    );
  });

  it("computes hull/perimeter legend presence statically via hasVisibleAreaConnections", () => {
    const hullConn = {
      id: "conn-hull",
      sourceId: "conn-hull",
      origin: "knowledge-pack",
      connectionKind: "knowledge",
      lensId: "people",
      displayMode: "hull",
      title: "Test Hull",
      summary: "",
      selected: false,
      emphasized: false,
      points: [
        { id: "a", label: "A", longitude: 130.4, latitude: 33.5 },
        { id: "b", label: "B", longitude: 130.5, latitude: 33.6 },
        { id: "c", label: "C", longitude: 130.6, latitude: 33.5 },
      ],
      claimIds: [],
      assertionIds: [],
      sourceIds: [],
      reviewStatus: "reviewed",
    } as unknown as MapConnectionProjection;

    expect(
      hasVisibleAreaConnections([hullConn], { itinerary: false, lens: true }, "people"),
    ).toBe(true);
    expect(
      hasVisibleAreaConnections([hullConn], { itinerary: false, lens: true }, "overview"),
    ).toBe(false);
    expect(
      hasVisibleAreaConnections([hullConn], { itinerary: false, lens: false }, "people"),
    ).toBe(false);
  });

  it("offloads non-active ghost and OVERVIEW markers via explicit 3-mode resolver without hijacking STRATUM (Issues #54 & #55)", () => {
    const atlasMapSrc = fs.readFileSync(path.resolve(__dirname, "atlas-map.tsx"), "utf-8");
    const mapLibreHookSrc = fs.readFileSync(
      path.resolve(__dirname, "use-maplibre-instance.ts"),
      "utf-8",
    );
    const markersHookSrc = fs.readFileSync(path.resolve(__dirname, "use-map-markers.ts"), "utf-8");
    expect(markersHookSrc).toContain("partitionUnifiedMarkers(unifiedMarkers,");
    expect(markersHookSrc).toContain("resolveMapMarkerPartitionMode(");
    expect(markersHookSrc).toContain("explorationMode");
    expect(markersHookSrc).not.toContain("isOverviewMode");
    expect(atlasMapSrc).toContain("useMapMarkers(");
    expect(mapLibreHookSrc).toContain("syncSettledViewport()");
    expect(atlasMapSrc).toContain("useGhostDotOverlay(");
    expect(atlasMapSrc).toContain("findGhostDotAtPoint(point)");
    expect(atlasMapSrc).toContain("mapGhostDotCanvas");

    const ghostHookSrc = fs.readFileSync(
      path.resolve(__dirname, "use-ghost-dot-overlay.ts"),
      "utf-8",
    );
    expect(ghostHookSrc).toContain('map.on("render", draw)');
    expect(ghostHookSrc).toContain('map.on("resize", draw)');
    expect(ghostHookSrc).not.toContain('map.on("move", draw)');
    expect(ghostHookSrc).not.toContain('map.on("zoom", draw)');
  });
});
