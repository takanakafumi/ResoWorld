import { describe, expect, it } from "vitest";
import {
  ancientDefenseNetworkPack,
  getAllLoadedKnowledgePacks,
  shikinaishaNetworkPack,
  yayoiArchaeologyNetworkPack,
} from "@/domain/lens-packs/pack-loader";
import { genpeiDannouraPack } from "@/domain/lens-packs/genpei-dannoura-pack";
import { munakataOkinoshimaSacredLandscapePack } from "@/domain/lens-packs/munakata-okinoshima-pack";
import {
  EMPTY_HISTORICAL_OVERLAY_PROJECTION,
  projectHistoricalOverlay,
} from "./historical-overlays";

describe("historical-overlays (LENS空間構造プロジェクションエンジン)", () => {
  it("verifies declarative spatialOverlay definition across 4 core packs", () => {
    // 1. Dazaifu Defense Network Pack
    const defenseOverlay = ancientDefenseNetworkPack.presets[0]?.spatialOverlay;
    expect(defenseOverlay).toBeDefined();
    expect(defenseOverlay?.type).toBe("FeatureCollection");
    expect(defenseOverlay?.features.length).toBeGreaterThanOrEqual(11);

    const defenseIds = defenseOverlay!.features.map((f) => f.properties.id);
    expect(defenseIds).toContain("moat-mizuki-north");
    expect(defenseIds).toContain("barrier-mizuki-main");
    expect(defenseIds).toContain("barrier-shomizuki-west");
    expect(defenseIds).toContain("route-west-kando");
    expect(defenseIds).toContain("route-east-kando");
    expect(defenseIds).toContain("zone-ono-castle");
    expect(defenseIds).toContain("zone-kii-castle");
    expect(defenseIds).toContain("gate-mizuki-west");
    expect(defenseIds).toContain("gate-mizuki-east");

    // Invariant: Mizuki main barrier coordinates must run from southwest (Shimo-ōri) to northeast (Shioji mountain foot)
    const mizukiFeature = defenseOverlay!.features.find((f) => f.properties.id === "barrier-mizuki-main");
    expect(mizukiFeature?.geometry.type).toBe("LineString");
    if (mizukiFeature?.geometry.type === "LineString") {
      const coords = mizukiFeature.geometry.coordinates;
      expect(coords[0][0]).toBeLessThan(coords[coords.length - 1][0]); // lng increases SW -> NE
      expect(coords[0][1]).toBeLessThan(coords[coords.length - 1][1]); // lat increases SW -> NE
      expect(coords[1]).toEqual([130.4956, 33.5133]); // Mizuki West Gate alignment
      expect(coords[3]).toEqual([130.5056, 33.5186]); // Mizuki East Gate alignment
    }

    // Invariant: West Kando must pass through Mizuki West Gate
    const westKandoFeature = defenseOverlay!.features.find((f) => f.properties.id === "route-west-kando");
    if (westKandoFeature?.geometry.type === "LineString") {
      expect(westKandoFeature.geometry.coordinates).toContainEqual([130.4956, 33.5133]);
    }

    // Invariant: East Kando must pass through Mizuki East Gate
    const eastKandoFeature = defenseOverlay!.features.find((f) => f.properties.id === "route-east-kando");
    if (eastKandoFeature?.geometry.type === "LineString") {
      expect(eastKandoFeature.geometry.coordinates).toContainEqual([130.5056, 33.5186]);
    }

    // Invariant: Umi-Kamado branch Kamado Shrine endpoint matches canonical place-kamado-jinja coordinates
    const umiKamadoFeature = defenseOverlay!.features.find((f) => f.properties.id === "route-umi-kamado-branch");
    const kamadoEntity = shikinaishaNetworkPack.entities.find((e) => e.id === "place-kamado-jinja");
    expect(kamadoEntity?.coordinates).toEqual({ latitude: 33.5289, longitude: 130.5524 });
    if (umiKamadoFeature?.geometry.type === "MultiLineString") {
      expect(umiKamadoFeature.geometry.coordinates[1]?.at(-1)).toEqual([
        kamadoEntity!.coordinates!.longitude,
        kamadoEntity!.coordinates!.latitude,
      ]);
    }

    // 2. Yayoi Archaeology Network Pack
    const yayoiOverlay = yayoiArchaeologyNetworkPack.presets[0]?.spatialOverlay;
    expect(yayoiOverlay).toBeDefined();
    expect(yayoiOverlay?.features.length).toBeGreaterThanOrEqual(5);
    const yayoiIds = yayoiOverlay!.features.map((f) => f.properties.id);
    expect(yayoiIds).toContain("zone-nakoku-core");
    expect(yayoiIds).toContain("zone-itatuke-hie");
    expect(yayoiIds).toContain("zone-fumi-umi");
    expect(yayoiIds).toContain("zone-kasuya-koga");
    expect(yayoiIds).toContain("route-yayoi-corridor");

    // Invariant: Yayoi Corridor links Hakata Bay to Itazuke & Sugu-Okamoto
    const yayoiCorridor = yayoiOverlay!.features.find((f) => f.properties.id === "route-yayoi-corridor");
    expect(yayoiCorridor?.geometry.type).toBe("MultiLineString");
    if (yayoiCorridor?.geometry.type === "MultiLineString") {
      expect(yayoiCorridor.geometry.coordinates.length).toBe(3);
      expect(yayoiCorridor.geometry.coordinates[0][0]).toEqual([130.4018, 33.5899]); // Hakata Bay
      expect(yayoiCorridor.geometry.coordinates[0][3]).toEqual([130.4494, 33.5377]); // Sugu-Okamoto
    }

    // 3. Genpei Dannoura Pack (Kanmon Strait)
    const genpeiOverlay = genpeiDannouraPack.presets[0]?.spatialOverlay;
    expect(genpeiOverlay).toBeDefined();
    expect(genpeiOverlay?.features.length).toBeGreaterThanOrEqual(8);
    const genpeiIds = genpeiOverlay!.features.map((f) => f.properties.id);
    expect(genpeiIds).toContain("zone-moji-fortress");
    expect(genpeiIds).toContain("zone-tonogami-fortress");
    expect(genpeiIds).toContain("zone-dannoura-hinoyama");
    expect(genpeiIds).toContain("zone-chofu-toyoura");
    expect(genpeiIds).toContain("route-kanmon-current");
    expect(genpeiIds).toContain("route-sanyodo-buzen");
    expect(genpeiIds).toContain("gate-moji-seki");
    expect(genpeiIds).toContain("gate-akama-seki");

    // Invariant: Kanmon current flows west to east (Hibiki-nada to Suo-nada)
    const currentFeature = genpeiOverlay!.features.find((f) => f.properties.id === "route-kanmon-current");
    if (currentFeature?.geometry.type === "LineString") {
      const coords = currentFeature.geometry.coordinates;
      expect(coords[0][0]).toBeLessThan(coords[coords.length - 1][0]); // lng increases west to east
    }

    // Invariant: Sanyodo Buzen route passes through Akama-seki & Moji-seki
    const sanyodoFeature = genpeiOverlay!.features.find((f) => f.properties.id === "route-sanyodo-buzen");
    if (sanyodoFeature?.geometry.type === "LineString") {
      expect(sanyodoFeature.geometry.coordinates).toContainEqual([130.948, 33.958]); // Akama-seki
      expect(sanyodoFeature.geometry.coordinates).toContainEqual([130.963, 33.96]); // Moji-seki
    }

    // 4. Munakata Okinoshima Pack
    const munakataOverlay = munakataOkinoshimaSacredLandscapePack.presets.find(
      (p) => p.id === "munakata-three-shrines",
    )?.spatialOverlay;
    expect(munakataOverlay).toBeDefined();
    expect(munakataOverlay?.features.length).toBeGreaterThanOrEqual(4);
    const munakataIds = munakataOverlay!.features.map((f) => f.properties.id);
    expect(munakataIds).toContain("sightline-munakata-okinoshima");
    expect(munakataIds).toContain("zone-munakata-core");
    expect(munakataIds).toContain("zone-shikanoshima-hakata");
    expect(munakataIds).toContain("route-genkai-coastal");

    // Invariant: Sightline connects Hetsumiya -> Nakatsumiya (Oshima) -> Okitsumiya (Okinoshima) northwestwards
    const sightlineFeature = munakataOverlay!.features.find((f) => f.properties.id === "sightline-munakata-okinoshima");
    if (sightlineFeature?.geometry.type === "LineString") {
      const coords = sightlineFeature.geometry.coordinates;
      expect(coords[0]).toEqual([130.5144, 33.8311]); // Hetsumiya (Mainland)
      expect(coords[coords.length - 1]).toEqual([130.1042, 34.2415]); // Okitsumiya (Okinoshima)
      expect(coords[0][0]).toBeGreaterThan(coords[coords.length - 1][0]); // lng decreases SE -> NW
      expect(coords[0][1]).toBeLessThan(coords[coords.length - 1][1]); // lat increases SE -> NW
    }
  });

  it("ensures all spatialOverlay route and sightline lines are represented with matching color and dash style in legend", () => {
    const packs = [
      ...getAllLoadedKnowledgePacks(),
      genpeiDannouraPack,
      munakataOkinoshimaSacredLandscapePack,
    ];
    const lineCategories = new Set(["route-primary", "route-secondary", "sightline"]);

    for (const pack of packs) {
      for (const preset of pack.presets) {
        const overlay = preset.spatialOverlay;
        if (!overlay) continue;
        const legend = overlay.legend ?? [];
        for (const feature of overlay.features) {
          if (feature.geometry.type !== "LineString" && feature.geometry.type !== "MultiLineString") {
            continue;
          }
          if (!lineCategories.has(feature.properties.category)) continue;

          const featureColor = (feature.properties.color ?? "#38bdf8").toLowerCase();
          const featureDashed = Boolean(feature.properties.dashed);
          const hasMatchingLegend = legend.some(
            (item) =>
              !item.isPolygon &&
              item.color.toLowerCase() === featureColor &&
              Boolean(item.dashed) === featureDashed,
          );
          expect(
            hasMatchingLegend,
            `Preset "${preset.id}" feature "${feature.properties.id}" (${featureColor}, dashed=${featureDashed}) is missing a matching legend entry`,
          ).toBe(true);
        }
      }
    }
  });

  it("projects polygons, Kando lines, Mizuki barrier/moat, and gates into SVG screen coordinates", () => {
    const defenseOverlay = ancientDefenseNetworkPack.presets[0]?.spatialOverlay;
    expect(defenseOverlay).toBeDefined();

    const mockProjector = {
      project: ([lng, lat]: [number, number]) => ({
        x: (lng - 130) * 1000,
        y: (34 - lat) * 1000,
      }),
    };

    const projected = projectHistoricalOverlay(defenseOverlay, mockProjector);
    expect(projected.polygons.length).toBe(4);
    expect(projected.lines.length).toBe(7);
    expect(projected.gates.length).toBe(4);

    const mizukiBarrier = projected.lines.find((l) => l.id === "barrier-mizuki-main");
    expect(mizukiBarrier?.category).toBe("barrier");
    expect(mizukiBarrier?.segments[0]).toContain(",");

    const westKando = projected.lines.find((l) => l.id === "route-west-kando");
    expect(westKando?.category).toBe("route-primary");
    expect(westKando?.segments[0].split(" ").length).toBe(7);

    const eastKando = projected.lines.find((l) => l.id === "route-east-kando");
    expect(eastKando?.category).toBe("route-primary");
    expect(eastKando?.segments[0].split(" ").length).toBe(8);

    const mizukiWestGate = projected.gates.find((g) => g.id === "gate-mizuki-west");
    expect(mizukiWestGate).toBeDefined();
    expect(mizukiWestGate?.label).toBe("水城西門");
    expect(mizukiWestGate?.x).toBeGreaterThan(0);
    expect(mizukiWestGate?.y).toBeGreaterThan(0);

    const mizukiEastGate = projected.gates.find((g) => g.id === "gate-mizuki-east");
    expect(mizukiEastGate).toBeDefined();
    expect(mizukiEastGate?.label).toBe("水城東門");
    expect(mizukiEastGate?.x).toBeGreaterThan(0);
    expect(mizukiEastGate?.y).toBeGreaterThan(0);
  });

  it("applies zoom-based LOD, stroke scaling, sublabel threshold, and label toggles", () => {
    const defenseOverlay = ancientDefenseNetworkPack.presets[0]?.spatialOverlay;
    expect(defenseOverlay).toBeDefined();

    const mockProjector = {
      project: ([lng, lat]: [number, number]) => ({
        x: (lng - 130) * 1000,
        y: (34 - lat) * 1000,
      }),
    };

    // 1. Wide national zoom (~8.0): hides micro moats, gates, and labels; scales down strokes
    const wide = projectHistoricalOverlay(defenseOverlay, mockProjector, { zoom: 8.0 });
    expect(wide.polygons.length).toBe(4);
    expect(wide.gates.length).toBe(0);
    expect(wide.labels.length).toBe(0);
    expect(wide.lines.some((l) => l.id === "moat-mizuki-north")).toBe(false);
    expect(wide.lines.some((l) => l.id === "barrier-mizuki-main")).toBe(true);
    expect(wide.strokeScale).toBeLessThan(0.5);
    expect(wide.showCenterline).toBe(false);

    // 2. Medium regional zoom (~11.4): shows primary zone labels without verbose sublabels; keeps gates hidden
    const medium = projectHistoricalOverlay(defenseOverlay, mockProjector, { zoom: 11.4 });
    expect(medium.gates.length).toBe(0);
    expect(medium.labels.some((l) => l.id === "lbl-mizuki")).toBe(true);
    expect(medium.labels.some((l) => l.id === "lbl-west-kando")).toBe(false);
    expect(medium.labels.some((l) => l.id === "lbl-umi-branch")).toBe(false);
    expect(medium.labels.every((l) => l.sublabel === undefined)).toBe(true);
    expect(medium.strokeScale).toBeLessThan(1);

    // 3. Detailed corridor zoom (~13.0): reveals gates, corridor & secondary branch labels, sublabels, and full strokes
    const detail = projectHistoricalOverlay(defenseOverlay, mockProjector, { zoom: 13.0 });
    expect(detail.gates.length).toBe(4);
    expect(detail.gates.every((g) => g.showLabel)).toBe(true);
    expect(detail.labels.some((l) => l.id === "lbl-west-kando")).toBe(true);
    expect(detail.labels.some((l) => l.id === "lbl-umi-branch")).toBe(true);
    expect(detail.labels.some((l) => l.id === "lbl-kamado-branch")).toBe(true);
    expect(detail.labels.some((l) => l.id === "lbl-south-saikaido")).toBe(true);
    expect(detail.labels.some((l) => Boolean(l.sublabel))).toBe(true);
    expect(detail.strokeScale).toBe(1);
    expect(detail.showCenterline).toBe(true);

    // 4. Label toggle OFF suppresses HTML labels and gate text while preserving geometry
    const noLabels = projectHistoricalOverlay(defenseOverlay, mockProjector, {
      zoom: 13.0,
      showLabels: false,
    });
    expect(noLabels.polygons.length).toBe(4);
    expect(noLabels.lines.length).toBe(7);
    expect(noLabels.labels.length).toBe(0);
    expect(noLabels.gates.length).toBe(4);
    expect(noLabels.gates.every((g) => g.showLabel === false)).toBe(true);
  });

  it("separates spatialOverlay physical geography from point-to-point thematic clusters via focus-only", () => {
    const defenseConnections = ancientDefenseNetworkPack.presets[0]?.mapConnections ?? [];
    expect(defenseConnections.length).toBeGreaterThanOrEqual(4);
    expect(defenseConnections.every((c) => c.displayMode === "focus-only")).toBe(true);

    const genpeiConnections = genpeiDannouraPack.presets[0]?.mapConnections ?? [];
    expect(genpeiConnections.some((c) => c.id === "genpei-maritime-geography" && c.displayMode === "focus-only")).toBe(
      true,
    );

    const munakataConnections =
      munakataOkinoshimaSacredLandscapePack.presets.find((p) => p.id === "munakata-three-shrines")?.mapConnections ?? [];
    expect(
      munakataConnections.some((c) => c.id === "munakata-three-shrines-landscape" && c.displayMode === "focus-only"),
    ).toBe(true);
  });

  it("isolates conn-notsu-governance-realm to marine-deities hull and prevents point-to-point lines in dazaifu-defense-preset", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const datasetPath = path.resolve(__dirname, "../../data/published-review-dataset.json");
    const ds = JSON.parse(fs.readFileSync(datasetPath, "utf8")) as {
      atlas: {
        connections: Array<{
          id: string;
          lensId?: string;
          topicId?: string;
          displayMode?: string;
          facets?: Array<{ id: string }>;
        }>;
      };
    };

    const notsuHull = ds.atlas.connections.find((c) => c.id === "conn-notsu-governance-realm");
    expect(notsuHull).toBeDefined();
    expect(notsuHull?.displayMode).toBe("hull");
    expect(notsuHull?.topicId).toBe("marine-deities-preset");
    expect(notsuHull?.lensId).toBe("mythology");

    const dazaifuPoliticsConnections = ds.atlas.connections.filter(
      (c) =>
        (c.lensId === "politics" || (!c.lensId && c.facets?.some((f) => f.id === "politics"))) &&
        c.topicId === "dazaifu-defense-preset",
    );
    expect(dazaifuPoliticsConnections.length).toBeGreaterThanOrEqual(2);
    expect(
      dazaifuPoliticsConnections.every(
        (c) => c.displayMode !== undefined && c.displayMode !== "line",
      ),
    ).toBe(true);
  });

  it("handles undefined and empty overlays safely", () => {
    const mockProjector = {
      project: ([lng, lat]: [number, number]) => ({ x: lng, y: lat }),
    };

    expect(projectHistoricalOverlay(undefined, mockProjector)).toEqual(
      EMPTY_HISTORICAL_OVERLAY_PROJECTION,
    );
    expect(
      projectHistoricalOverlay({ type: "FeatureCollection", features: [] }, mockProjector),
    ).toEqual(EMPTY_HISTORICAL_OVERLAY_PROJECTION);
  });
});
