import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { Claim } from "@/domain/knowledge/schema";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumMemberships,
} from "@/domain/review/stratum-types";
import {
  DEVOTION_LAYERS,
  buildSanctuaryComplexResonanceIndex,
  detectSpotDevotionMembership,
  getSpotDevotionMemberships,
} from "@/domain/review/devotion-types";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import { DevotionColumnSection } from "./devotion-column-section";

describe("DevotionColumnSection (祈り層 P1–P5 UI Section)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claimsById = buildClaimsByIdMap(publishedDataset.claims as Claim[]);
  const spotById = new Map(spots.map((s) => [s.id, s]));
  const eraMemberships = getSpotStratumMemberships(spots, CHRONOLOGICAL_STRATA, { claimsById });
  const devotionMemberships = getSpotDevotionMemberships(
    spots,
    DEVOTION_LAYERS,
    { claimsById },
    eraMemberships,
  );
  const resonanceIndex = buildSanctuaryComplexResonanceIndex(spots, eraMemberships, devotionMemberships);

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

  it("renders bidirectional SanctuaryComplexResonance callouts for inner-core okumiya and primary-hub sanctuaries", () => {
    const omoto = spotById.get("omoto-jinja")!;
    const omotoHtml = renderToStaticMarkup(
      createElement(DevotionColumnSection, {
        spot: omoto,
        membership: devotionMemberships.get("omoto-jinja")!,
        sanctuaryResonance: resonanceIndex.bySpotId.get("omoto-jinja"),
      }),
    );
    expect(omotoHtml).toContain("聖域の奥所・純化核");
    expect(omotoHtml).toContain("宇佐神宮");

    const itsukushima = spotById.get("spot-import-3048de44")!;
    const itsukushimaHtml = renderToStaticMarkup(
      createElement(DevotionColumnSection, {
        spot: itsukushima,
        membership: devotionMemberships.get("spot-import-3048de44")!,
        sanctuaryResonance: resonanceIndex.bySpotId.get("spot-import-3048de44"),
      }),
    );
    expect(itsukushimaHtml).toContain("複合聖域エコシステム");
    expect(itsukushimaHtml).toContain("聖域圏全体 時4·祈5相");

    const takasu = spotById.get("spot-entity-c7a88993fa1035fe5cf1")!;
    const takasuHtml = renderToStaticMarkup(
      createElement(DevotionColumnSection, {
        spot: takasu,
        membership: devotionMemberships.get("spot-entity-c7a88993fa1035fe5cf1")!,
        sanctuaryResonance: resonanceIndex.bySpotId.get("spot-entity-c7a88993fa1035fe5cf1"),
      }),
    );
    expect(takasuHtml).toContain("複合聖域エコシステム");
    expect(takasuHtml).toContain("聖域圏全体 時4·祈5相");
    expect(takasuHtml).toContain("関連史跡 1");

    const raizan = spotById.get("spot-ikazuchi-jinja-chugu")!;
    const raizanHtml = renderToStaticMarkup(
      createElement(DevotionColumnSection, {
        spot: raizan,
        membership: devotionMemberships.get("spot-ikazuchi-jinja-chugu")!,
        sanctuaryResonance: resonanceIndex.bySpotId.get("spot-ikazuchi-jinja-chugu"),
      }),
    );
    expect(raizanHtml).toContain("複合聖域エコシステム");
    expect(raizanHtml).toContain("聖域圏全体 時3·祈5相");
  });

  it("distinguishes anchored 0-phase shrines (奉斎確認・祭祀相未調査), unanchored shrines (祭祀相・未調査), and non-devotional burials (非祭祀遺構・痕跡なし)", () => {
    const fuchikami = spotById.get("spot-fuchikami-jinja")!;
    const fuchikamiMem = detectSpotDevotionMembership(fuchikami, { claimsById }, 1);
    const fuchikamiHtml = renderToStaticMarkup(
      createElement(DevotionColumnSection, { spot: fuchikami, membership: fuchikamiMem }),
    );
    expect(fuchikamiMem.devotionCount).toBe(0);
    expect(fuchikamiMem.deityAnchor?.deities).toBeTruthy();
    expect(fuchikamiHtml).toContain("奉斎確認・祭祀相未調査");
    expect(fuchikamiHtml).toContain("奉斎神格（土台）");

    const goshadaimyojin = spotById.get("spot-import-166598d0")!;
    const goshadaimyojinMem = detectSpotDevotionMembership(goshadaimyojin, { claimsById }, 1);
    const goshadaimyojinHtml = renderToStaticMarkup(
      createElement(DevotionColumnSection, { spot: goshadaimyojin, membership: goshadaimyojinMem }),
    );
    expect(goshadaimyojinMem.devotionCount).toBe(0);
    expect(goshadaimyojinMem.deityAnchor).toBeUndefined();
    expect(goshadaimyojinHtml).toContain("祭祀相・未調査");
    expect(goshadaimyojinHtml).toContain("固有の祈り相（P1〜P5）の根拠が未採取です");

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
