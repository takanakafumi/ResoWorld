import { describe, expect, it } from "vitest";

import publishedDataset from "@/data/published-review-dataset.json";
import { LENS_PERSPECTIVE_IDS } from "@/domain/ontology/core-ontology";
import type { ReviewDataset, ReviewExplorationSuggestion } from "@/domain/review/types";
import { currentSuggestions, evaluateVisitCandidate } from "./suggestion-policy";

function suggestion(id: string, actionType: ReviewExplorationSuggestion["actionType"], targetKind?: ReviewExplorationSuggestion["targetKind"]): ReviewExplorationSuggestion {
  return {
    id,
    title: "Next comparison site",
    targetName: "Unvisited place",
    targetPlaceId: `place-${id}`,
    actionType,
    targetKind,
    latitude: 35,
    longitude: 135,
    question: "What can be compared on site?",
    missingInformation: "The contents of the local sources.",
    reason: "To test the connection with a visited place.",
    expectedObservation: "Compare the exhibition and remains.",
    uncertainty: "The interpretation may change.",
    claimIds: ["claim-a"],
    anchorSpotIds: ["spot-a"],
    connectionIds: ["connection-a"],
    initialStatus: "suggested",
  };
}

describe("currentSuggestions", () => {
  it("shows only grounded unvisited field-visit candidates and prioritizes missed visits", () => {
    const result = currentSuggestions([
      suggestion("old-revisit", "revisit"), suggestion("old-research", "literature_research"),
      suggestion("knowledge", "field_visit", "knowledge_unvisited"), suggestion("missed", "field_visit", "missed_visit"),
      suggestion("critical", "revisit", "critical_revisit"),
    ]);
    expect(result.map(({ id }) => id)).toEqual(["missed", "knowledge"]);
  });

  it("keeps incomplete ideas out of NEXT until they pass the adoption gate", () => {
    const incomplete = suggestion("idea", "field_visit", "knowledge_unvisited");
    incomplete.targetPlaceId = undefined;
    incomplete.connectionIds = [];
    incomplete.expectedObservation = "";
    expect(evaluateVisitCandidate(incomplete)).toEqual({
      accepted: false,
      reasons: ["missing-target-place", "missing-grounding", "missing-visit-purpose"],
    });
    expect(currentSuggestions([incomplete])).toEqual([]);
  });

  it("rejects a candidate with an invalid position", () => {
    const invalid = suggestion("invalid-position", "field_visit", "missed_visit");
    invalid.latitude = Number.NaN;
    expect(evaluateVisitCandidate(invalid)).toEqual({ accepted: false, reasons: ["invalid-position"] });
  });
});

describe("published NEXT suggestions invariants", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const suggestions = dataset.atlas?.suggestions ?? [];

  it("ensures every published static suggestion passes evaluateVisitCandidate without silent drops", () => {
    expect(suggestions.length).toBeGreaterThanOrEqual(1);
    const rejected = suggestions.flatMap((item) => {
      const result = evaluateVisitCandidate(item);
      return result.accepted ? [] : [`${item.id} (${item.targetName}): ${result.reasons.join(", ")}`];
    });
    expect(rejected, "Published NEXT suggestions silently rejected by adoption gate").toEqual([]);
  });

  it("maintains grounded NEXT coverage across all 5 LENS perspectives", () => {
    const accepted = currentSuggestions(suggestions);
    const countByLens = new Map<string, number>();
    for (const item of accepted) {
      if (item.lensId) {
        countByLens.set(item.lensId, (countByLens.get(item.lensId) ?? 0) + 1);
      }
    }
    for (const lensId of LENS_PERSPECTIVE_IDS) {
      expect(
        countByLens.get(lensId) ?? 0,
        `LENS perspective "${lensId}" has no accepted NEXT candidates`,
      ).toBeGreaterThanOrEqual(1);
    }
  });

  it("ensures every published NEXT suggestion carries a concise lensCue", () => {
    const missingLensCue = suggestions
      .filter((item) => !item.lensCue?.trim())
      .map((item) => `${item.id} (${item.targetName})`);
    expect(missingLensCue, "Published NEXT suggestions missing lensCue").toEqual([]);
  });
});
