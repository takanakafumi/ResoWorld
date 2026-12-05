import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { Claim } from "@/domain/knowledge/schema";
import { buildClaimsByIdMap } from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import { StratigraphicColumnCard } from "./stratigraphic-column-card";

describe("StratigraphicColumnCard — L1 3-Tier Epistemic Grounding UI (ADR-0030 Criterion 7)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claims = publishedDataset.claims as Claim[];
  const claimsById = buildClaimsByIdMap(claims);
  const spotById = new Map(spots.map((s) => [s.id, s]));

  it("renders 重みA (考古/祭祀場) on archaeological/megalithic L1 sites", () => {
    const munakata = spotById.get("munakata-taisha")!;
    const html = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: munakata,
        stratumContext: { claimsById },
      }),
    );
    expect(html).toContain("5層フル累重");
    expect(html).toContain("重みA · 考古/祭祀場");
    expect(html).toContain('data-grounding-tier="A_ARCHAEOLOGICAL"');
  });

  it("renders 重みB (記紀/風土記) and co-occurring Tier C note on Shikaumi Shrine", () => {
    const shikaumi = spotById.get("spot-shikaumi-jinja")!;
    const html = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: shikaumi,
        stratumContext: { claimsById },
      }),
    );
    expect(html).toContain("5層フル累重");
    expect(html).toContain("重みB · 記紀/風土記");
    expect(html).toContain("併存する民俗・自然伝承（重みC）: お潮井");
  });

  it("renders dashed 重みC (民俗/自然伝承・層数外) reference card on Hakozaki-gu and Najima-jinja even in compact mode", () => {
    const hakozaki = spotById.get("spot-hakozaki-gu")!;
    const hakozakiFullHtml = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: hakozaki,
        stratumContext: { claimsById },
      }),
    );
    expect(hakozakiFullHtml).toContain("3層累重");
    expect(hakozakiFullHtml).toContain("重みC · 民俗/自然伝承（層数外）");
    expect(hakozakiFullHtml).toContain("参考検出語: お潮井");
    expect(hakozakiFullHtml).toContain('data-reference="true"');
    expect(hakozakiFullHtml).toContain("◌");

    const najima = spotById.get("spot-najima-jinja")!;
    const najimaCompactHtml = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: najima,
        stratumContext: { claimsById },
        compact: true,
      }),
    );
    expect(najimaCompactHtml).toContain("重みC · 民俗/自然伝承（層数外）");
    expect(najimaCompactHtml).toContain("参考検出語: 帆柱石");
    expect(najimaCompactHtml).toContain('data-grounding-tier="C_FOLK_NATURE_TRADITION"');
  });
});
