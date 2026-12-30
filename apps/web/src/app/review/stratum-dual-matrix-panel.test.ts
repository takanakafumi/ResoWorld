import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { Claim } from "@/domain/knowledge/schema";
import {
  DEVOTION_LAYERS,
  buildDualStratumMatrixProjection,
  getSpotDevotionMemberships,
  resolveDualMatrixFilterMeta,
} from "@/domain/review/devotion-types";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumMemberships,
  isUnattestedTraditionalSanctuary,
} from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import { StratumDualMatrixPanel } from "./stratum-dual-matrix-panel";

describe("StratumDualMatrixPanel — ADR-0030 Criterion 9 (時0 vs 時? separation)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claims = publishedDataset.claims as Claim[];
  const claimsById = buildClaimsByIdMap(claims);
  const eraMemberships = getSpotStratumMemberships(spots, CHRONOLOGICAL_STRATA, { claimsById });
  const devotionMemberships = getSpotDevotionMemberships(
    spots,
    DEVOTION_LAYERS,
    { claimsById },
    eraMemberships,
  );
  const projection = buildDualStratumMatrixProjection(spots, eraMemberships, devotionMemberships);

  it("distinguishes 時? (unattested traditional shrines) from 時0 (modern/scenic spots) while preserving internal eraCount = 0", () => {
    expect(isUnattestedTraditionalSanctuary(0, "shrine")).toBe(true);
    expect(isUnattestedTraditionalSanctuary(0, "temple")).toBe(true);
    expect(isUnattestedTraditionalSanctuary(0, "modern_religious")).toBe(false);
    expect(isUnattestedTraditionalSanctuary(0, "natural_landmark")).toBe(false);
    expect(isUnattestedTraditionalSanctuary(1, "shrine")).toBe(false);

    const htmlAll = renderToStaticMarkup(
      createElement(StratumDualMatrixPanel, {
        projection,
        onPickSpot: () => {},
      }),
    );
    expect(htmlAll).toContain("現代/未比定");

    const htmlCell02 = renderToStaticMarkup(
      createElement(StratumDualMatrixPanel, {
        projection,
        activeFilter: { kind: "cell", key: "0:2" },
        onPickSpot: () => {},
      }),
    );
    expect(htmlCell02).toContain("時代L0（現代/未比定）");
    expect(htmlCell02).toContain("濱男神社");
    expect(htmlCell02).toContain("時?·祈2");
    expect(htmlCell02).toContain('data-era-unattested="true"');

    const htmlCell01 = renderToStaticMarkup(
      createElement(StratumDualMatrixPanel, {
        projection,
        activeFilter: { kind: "cell", key: "0:1" },
        onPickSpot: () => {},
      }),
    );
    expect(htmlCell01).toContain("薬王寺白鬚神社");
    expect(htmlCell01).toContain("時?·祈1");
    expect(htmlCell01).toContain('data-era-unattested="true"');

    const htmlCell00 = renderToStaticMarkup(
      createElement(StratumDualMatrixPanel, {
        projection,
        activeFilter: { kind: "cell", key: "0:0" },
        onPickSpot: () => {},
      }),
    );
    expect(htmlCell00).toContain("宝満神宮寺・根本山 宝満堂");
    expect(htmlCell00).toContain("時0·祈0");
    expect(htmlCell00).not.toContain('data-era-unattested="true"');
    expect(htmlCell00).not.toContain("時?·祈");

    const cell02Meta = resolveDualMatrixFilterMeta(projection, { kind: "cell", key: "0:2" });
    expect(cell02Meta?.label).toBe("時代L0（現代/未比定） × 祈りP2相");
    expect(cell02Meta?.spotIdSet.has("spot-hamao-shrine")).toBe(true);
  });

  it("supports MECE 6-region cross-comparison and composite sanctuary / shinbutsu-bunri pair comparison with map filter metadata (Issue #80)", () => {
    expect(projection.regions).toHaveLength(6);
    const totalRegionalSpots = projection.regions.reduce((acc, r) => acc + r.spotCount, 0);
    expect(totalRegionalSpots).toBe(projection.totalEligibleSpots);

    const karatsuMeta = resolveDualMatrixFilterMeta(projection, {
      kind: "region",
      id: "karatsu_itoshima",
    });
    expect(karatsuMeta).toBeDefined();
    expect(karatsuMeta?.filterKey).toBe("region:karatsu_itoshima");
    expect(karatsuMeta?.spotIdSet.has("spot-kagami-jinja-karatsu")).toBe(true);
    expect(karatsuMeta?.spotIdSet.has("spot-tajima-jinja-kabeshima")).toBe(true);

    const regionHtml = renderToStaticMarkup(
      createElement(StratumDualMatrixPanel, {
        projection,
        activeFilter: { kind: "region", id: "karatsu_itoshima" },
        onPickSpot: () => {},
      }),
    );
    expect(regionHtml).toContain("地域横断比較 · 6エリア");
    expect(regionHtml).toContain("糸島・唐津・松浦・長崎");
    expect(regionHtml).toContain("鏡神社");

    // Shinbutsu-bunri pairs surface cleanly with hasShinbutsuPair = true
    for (const shinbutsuComplexId of [
      "complex-hakozaki-gu",
      "complex-najima-jinja",
      "complex-kora-taisha",
      "complex-kagamiyama-kagami-jinja",
      "complex-itsukushima-misen",
    ]) {
      const c = projection.complexById.get(shinbutsuComplexId);
      expect(c, `Expected complex ${shinbutsuComplexId}`).toBeDefined();
      expect(c!.hasShinbutsuPair, `${shinbutsuComplexId} should be tagged as shinbutsu pair`).toBe(true);
    }

    const kagamiComplexMeta = resolveDualMatrixFilterMeta(projection, {
      kind: "complex",
      id: "complex-kagamiyama-kagami-jinja",
    });
    expect(kagamiComplexMeta?.filterKey).toBe("complex:complex-kagamiyama-kagami-jinja");
    expect(kagamiComplexMeta?.spotIdSet.has("spot-kagami-jinja-karatsu")).toBe(true);
    expect(kagamiComplexMeta?.spotIdSet.has("spot-aizenin-kagamiyama")).toBe(true);

    const complexHtml = renderToStaticMarkup(
      createElement(StratumDualMatrixPanel, {
        projection,
        activeFilter: { kind: "complex", id: "complex-hakozaki-gu" },
        onPickSpot: () => {},
      }),
    );
    expect(complexHtml).toContain("筥崎宮・恵光院 聖域群");
    expect(complexHtml).toContain("恵光院燈籠堂");
    expect(complexHtml).toContain("神仏分離・習合");
    expect(complexHtml).toContain("聖域圏全体");

    const raizanHtml = renderToStaticMarkup(
      createElement(StratumDualMatrixPanel, {
        projection,
        activeFilter: { kind: "complex", id: "complex-raizan" },
        onPickSpot: () => {},
      }),
    );
    expect(raizanHtml).toContain("聖域圏全体: 時代3層（L2・L4・L5） × 祈り5相 · 主座単体: 時2·祈5");

    const takasuHtml = renderToStaticMarkup(
      createElement(StratumDualMatrixPanel, {
        projection,
        activeFilter: { kind: "cell", key: "3:5" },
        onPickSpot: () => {},
      }),
    );
    expect(takasuHtml).toContain("高祖神社");
    expect(takasuHtml).toContain("高良大社");
    expect(takasuHtml).toContain("厳島神社");
    expect(takasuHtml).toContain("圏時4");

    const raizanCellHtml = renderToStaticMarkup(
      createElement(StratumDualMatrixPanel, {
        projection,
        activeFilter: { kind: "cell", key: "2:5" },
        onPickSpot: () => {},
      }),
    );
    expect(raizanCellHtml).toContain("雷神社 中宮");
    expect(raizanCellHtml).toContain("圏時3");
  });
});
