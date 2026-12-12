import { describe, expect, it } from "vitest";

import type { ReviewAtlasSpot } from "@/domain/review/types";
import { validClaimFixture } from "@/domain/knowledge/fixtures";

import { resolveApplicableLensPresets, resolveLensEntityForSpot } from "./preset-selection";
import { religionRelationsPack, wajindenRoutesPack } from "./seed-packs";

function spot(name: string): ReviewAtlasSpot {
  return { id: `spot-${name}`, name, region: "地域", kind: "訪問地点", latitude: 0, longitude: 0, claimIds: [] };
}

describe("resolveLensEntityForSpot", () => {
  it("finds a visited archaeological entity inside the route preset", () => {
    expect(resolveLensEntityForSpot(
      wajindenRoutesPack,
      "wajinden-comparison",
      spot("伊都国歴史博物館"),
    )?.id).toBe("ito-history-museum");
  });
});
describe("resolveApplicableLensPresets", () => {
  it("does not activate a preset from a peripheral entity alone", () => {
    const peripheralClaim = {
      ...validClaimFixture,
      id: "claim-wei",
      subject: { ...validClaimFixture.subject, id: "wei", name: "魏" },
    };

    expect(resolveApplicableLensPresets(wajindenRoutesPack, [peripheralClaim], [])).toEqual([]);
  });

  it("returns only presets connected to the current exploration", () => {
    const claim = {
      ...validClaimFixture,
      id: "claim-chikushi-shrine",
      subject: { name: "筑紫神社", type: "Place" as const },
      places: [{ name: "筑紫神社", role: "observed_place" as const }],
    };
    const visitedSpot = { ...spot("筑紫神社"), claimIds: [claim.id] };
    const applicable = resolveApplicableLensPresets(religionRelationsPack, [claim], [visitedSpot]);
    expect(applicable.map((preset) => preset.presetId)).toContain("archaic-local-shrines");
    expect(applicable.every((preset) => preset.spotIds.length > 0 || preset.claimIds.length > 0)).toBe(true);
  });
});
