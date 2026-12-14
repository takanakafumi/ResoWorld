import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { Claim } from "@/domain/knowledge/schema";
import { buildClaimsByIdMap } from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import { StratigraphicColumnCard } from "./stratigraphic-column-card";

describe("StratigraphicColumnCard — L1/L2 3-Tier Epistemic Grounding UI (ADR-0030 Criteria 7–8)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claims = publishedDataset.claims as Claim[];
  const claimsById = buildClaimsByIdMap(claims);
  const spotById = new Map(spots.map((s) => [s.id, s]));

  it("renders 重みA (考古/遺構) on archaeological/megalithic L1 sites", () => {
    const munakata = spotById.get("munakata-taisha")!;
    const html = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: munakata,
        stratumContext: { claimsById },
      }),
    );
    expect(html).toContain("5層フル累重");
    expect(html).toContain("重みA · 考古/遺構");
    expect(html).toContain('data-grounding-tier="A_ARCHAEOLOGICAL"');
  });

  it("renders 重みB (記紀/風土記) on Shikaumi Shrine and L1 Tier C (綾杉) + L2 Tier B on Kashii-gu", () => {
    const shikaumi = spotById.get("spot-shikaumi-jinja")!;
    const shikaumiHtml = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: shikaumi,
        stratumContext: { claimsById },
      }),
    );
    expect(shikaumiHtml).toContain("5層フル累重");
    expect(shikaumiHtml).toContain("重みB · 記紀/風土記");
    expect(shikaumiHtml).toContain("併存する民俗・自然伝承（重みC）: お潮井");

    const kashii = spotById.get("spot-kashii-gu")!;
    const kashiiHtml = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: kashii,
        stratumContext: { claimsById },
      }),
    );
    expect(kashiiHtml).toContain("重みB · 記紀/風土記");
    expect(kashiiHtml).toContain("参考検出語: 綾杉");
  });

  it("renders dashed 重みC reference cards for L1 folk-nature and L2 later-legend on Hakozaki-gu and Najima-jinja even in compact mode", () => {
    const hakozaki = spotById.get("spot-hakozaki-gu")!;
    const hakozakiFullHtml = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: hakozaki,
        stratumContext: { claimsById },
      }),
    );
    expect(hakozakiFullHtml).toContain("3層累重");
    expect(hakozakiFullHtml).toContain("重みC · 民俗/後世伝承（層数外）");
    expect(hakozakiFullHtml).toContain("重みC · 後世社伝/祭神伝承（層数外）");
    expect(hakozakiFullHtml).toContain("参考検出語: お潮井");
    expect(hakozakiFullHtml).toContain("参考検出語: 応神天皇");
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
    expect(najimaCompactHtml).toContain("重みC · 民俗/後世伝承（層数外）");
    expect(najimaCompactHtml).toContain("参考検出語: 帆柱石");
    expect(najimaCompactHtml).toContain('data-grounding-tier="C_FOLK_NATURE_TRADITION"');
    expect(najimaCompactHtml).toContain('data-grounding-tier="C_LATER_LEGEND_TRADITION"');
  });

  it("renders stratigraphic column with dashed Tier C cards and 年代未比定 (not 判定保留) when an unattested shrine has only Tier C references", () => {
    const hamao = spotById.get("spot-hamao-shrine")!;
    const hamaoHtml = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: hamao,
        stratumContext: { claimsById },
      }),
    );
    expect(hamaoHtml).toContain("年代未比定 · 参考要素あり（層数外）");
    expect(hamaoHtml).toContain("参考検出語: 神功皇后");
    expect(hamaoHtml).not.toContain("判定保留");

    const wajiro = spotById.get("spot-wajiro-yonsha")!;
    const wajiroHtml = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: wajiro,
        stratumContext: { claimsById },
      }),
    );
    expect(wajiroHtml).toContain("単層");
    expect(wajiroHtml).toContain("参考検出語: 神功皇后");
    expect(wajiroHtml).not.toContain("判定保留");

    const nata = spotById.get("spot-nata-shikishiki")!;
    const nataHtml = renderToStaticMarkup(
      createElement(StratigraphicColumnCard, {
        spot: nata,
        stratumContext: { claimsById },
      }),
    );
    expect(nataHtml).toContain("単層");
    expect(nataHtml).toContain("参考検出語: お潮井");
    expect(nataHtml).not.toContain("判定保留");
  });
});
