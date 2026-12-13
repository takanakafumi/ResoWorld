import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { Claim } from "@/domain/knowledge/schema";
import { detectSpotDevotionMembership } from "@/domain/review/devotion-types";
import { buildClaimsByIdMap } from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import { DevotionColumnSection } from "./devotion-column-section";

describe("DevotionColumnSection (祈り層 P1–P5 UI Section)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claimsById = buildClaimsByIdMap(publishedDataset.claims as Claim[]);
  const spotById = new Map(spots.map((s) => [s.id, s]));

  it("renders full 5-phase devotion cards (5相フル結晶) on Kashii-gu", () => {
    const kashii = spotById.get("spot-kashii-gu")!;
    const membership = detectSpotDevotionMembership(kashii, { claimsById }, 4);
    const html = renderToStaticMarkup(
      createElement(DevotionColumnSection, { spot: kashii, membership }),
    );
    expect(html).toContain("5相フル結晶");
    expect(html).toContain("P1");
    expect(html).toContain("P2");
    expect(html).toContain("P3");
    expect(html).toContain("P4");
    expect(html).toContain("P5");
  });

  it("renders devotional Kofun callout badge on Sekijinsan Kofun (石人山古墳)", () => {
    const sekijinsan = spotById.get("spot-sekijinsan-kofun")!;
    const membership = detectSpotDevotionMembership(sekijinsan, { claimsById }, 1);
    const html = renderToStaticMarkup(
      createElement(DevotionColumnSection, { spot: sekijinsan, membership }),
    );
    expect(html).toContain("祈られた古墳・遺跡");
    expect(html).toContain("P2");
  });

  it("renders modern conception signature & borrowed motif tags with devotionCount=0 on Homan Shinguji", () => {
    const homanShinguji = spotById.get("spot-homan-shinguji")!;
    const membership = detectSpotDevotionMembership(homanShinguji, { claimsById }, 0);
    const html = renderToStaticMarkup(
      createElement(DevotionColumnSection, { spot: homanShinguji, membership }),
    );
    expect(html).toContain("現代構想先行（引用モチーフ検出）");
    expect(html).toContain("香椎宮綾杉木片");
    expect(html).toContain('data-devotion-count="0"');
  });

  it("distinguishes uninvestigated active shrines (祭祀相・未調査) from non-devotional archaeological burials (非祭祀遺構・痕跡なし)", () => {
    const fuchikami = spotById.get("spot-fuchikami-jinja")!;
    const fuchikamiMem = detectSpotDevotionMembership(fuchikami, { claimsById }, 1);
    const fuchikamiHtml = renderToStaticMarkup(
      createElement(DevotionColumnSection, { spot: fuchikami, membership: fuchikamiMem }),
    );
    expect(fuchikamiMem.devotionCount).toBe(0);
    expect(fuchikamiHtml).toContain("祭祀相・未調査");
    expect(fuchikamiHtml).toContain("固有の祈り相（P1〜P5）の根拠が未採取です");

    const iwatoyama = spotById.get("spot-iwatoyama-kofun")!;
    const iwatoyamaMem = detectSpotDevotionMembership(iwatoyama, { claimsById }, 1);
    const iwatoyamaHtml = renderToStaticMarkup(
      createElement(DevotionColumnSection, { spot: iwatoyama, membership: iwatoyamaMem }),
    );
    expect(iwatoyamaMem.devotionCount).toBe(0);
    expect(iwatoyamaHtml).toContain("非祭祀遺構・痕跡なし");
    expect(iwatoyamaHtml).toContain("固有の祈り相（P1〜P5）の痕跡は現在確認されていません");
  });
});
