import { describe, expect, it } from "vitest";

import { lensHistoricalTimeLabel } from "./assertion-presentation";
import { munakataOkinoshimaSacredLandscapePack } from "./munakata-okinoshima-pack";
import { projectLensPreset } from "./projection";

describe("munakataOkinoshimaSacredLandscapePack", () => {
  it("separates archaeological evidence from institutional history", () => {
    const timelineAssertions = munakataOkinoshimaSacredLandscapePack.assertions
      .filter((assertion) => assertion.relationFamily !== "enshrinement" && assertion.relationFamily !== "association")
      .slice()
      .sort((a, b) => (a.sequence ?? Number.MAX_SAFE_INTEGER) - (b.sequence ?? Number.MAX_SAFE_INTEGER));
    const timeLabels = [...new Set(
      timelineAssertions.map((assertion) => lensHistoricalTimeLabel(assertion.historicalTime)),
    )];
    const entityById = new Map(
      munakataOkinoshimaSacredLandscapePack.entities.map((entity) => [entity.id, entity]),
    );

    expect(timeLabels).toEqual([
      "4世紀～9世紀末（約300–899年）",
      "4世紀後半以降（約350–899年）",
      "古墳時代を中心とする対外交流期（約350–599年）",
      "寛平6年（894年）",
      "昭和8年（1933年）",
    ]);
    expect([
      entityById.get(timelineAssertions[2]!.subjectId)?.label,
      entityById.get(timelineAssertions[2]!.objectId)?.label,
    ]).toEqual(["ヤマト王権", "宗像氏"]);
    expect(new Set(timelineAssertions.map((assertion) => assertion.evidenceBasis))).toEqual(
      new Set(["modern-documentation", "institutional-tradition"]),
    );
  });

  it("keeps current enshrinement outside the ancient ritual timeline", () => {
    const timelineAssertions = munakataOkinoshimaSacredLandscapePack.assertions.filter(
      (assertion) => assertion.relationFamily !== "enshrinement" && assertion.relationFamily !== "association",
    );
    const current = projectLensPreset(munakataOkinoshimaSacredLandscapePack, "munakata-three-shrines");

    expect(timelineAssertions.some((assertion) => assertion.relationFamily === "enshrinement")).toBe(false);
    expect(current.edges.filter((edge) => edge.relationFamily === "enshrinement")).toHaveLength(3);
    expect(current.edges.every((edge) => edge.historicalTime === null)).toBe(true);
  });
});
