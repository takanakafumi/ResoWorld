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
});
