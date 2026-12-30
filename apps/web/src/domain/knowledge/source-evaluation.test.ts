import { describe, expect, it } from "vitest";

import {
  deriveCertaintyTierFromClaim,
  deriveCertaintyTierFromLensAssertion,
  deriveSourceCategoryFromLensSource,
  HISTORICAL_NATURE_META,
  HistoricalNatureLabelSchema,
  LANDSCAPE_FORMATION_META,
  LandscapeFormationAnalysisSchema,
  LandscapeFormationModelSchema,
  RegionalComparisonEntrySchema,
  SacredSiteStratigraphyProfileSchema,
  SourceTraditionComparisonEntrySchema,
} from "./source-evaluation";
import {
  REGIONAL_COMPARISON_ENTRIES,
  resolveSpotStratigraphyProfile,
  SACRED_SITE_STRATIGRAPHY_PROFILES,
  SOURCE_TRADITION_COMPARISON_ENTRIES,
} from "./stratigraphy-profiles";
import { munakataOkinoshimaSacredLandscapePack } from "../lens-packs/munakata-okinoshima-pack";
import { izumoKunitsukamiPack } from "../lens-packs/izumo-kunitsukami-pack";
import { registeredLensTopics } from "../lens-packs/knowledge-registry";

describe("source evaluation & stratigraphy profile domain", () => {
  it("derives SourceCategory (A/B/C/D) deterministically with explicit override priority", () => {
    expect(
      deriveSourceCategoryFromLensSource({
        title: "『出雲国風土記』",
        kind: "classical-text",
      }),
    ).toBe("A");

    expect(
      deriveSourceCategoryFromLensSource({
        title: "『延喜式』神名帳",
        kind: "modern-reference",
      }),
    ).toBe("A");

    expect(
      deriveSourceCategoryFromLensSource({
        title: "志賀海神社 社伝由緒",
        kind: "modern-reference",
      }),
    ).toBe("B");

    expect(
      deriveSourceCategoryFromLensSource({
        title: "『ホツマツタヱ』・『東日流外三郡誌』比較ノート",
        kind: "modern-reference",
      }),
    ).toBe("C");

    expect(
      deriveSourceCategoryFromLensSource({
        title: "廿日市市 登山マップ",
        kind: "modern-reference",
      }),
    ).toBe("D");

    expect(
      deriveSourceCategoryFromLensSource({
        title: "任意タイトル",
        sourceCategory: "B",
      }),
    ).toBe("B");
  });

  it("derives CertaintyTier (A/B/C/D) for LensAssertions and Exploration Claims", () => {
    expect(
      deriveCertaintyTierFromLensAssertion({
        nature: "reviewed-reference",
        evidenceBasis: "modern-documentation",
        confidence: "high",
        reviewStatus: "reviewed",
      }),
    ).toBe("A");

    expect(
      deriveCertaintyTierFromLensAssertion({
        nature: "reviewed-reference",
        evidenceBasis: "institutional-tradition",
        confidence: "medium",
        reviewStatus: "reviewed",
      }),
    ).toBe("B");

    expect(
      deriveCertaintyTierFromLensAssertion({
        nature: "scholarly-hypothesis",
        evidenceBasis: "scholarly-analysis",
        confidence: "medium",
        reviewStatus: "draft",
      }),
    ).toBe("C");

    expect(
      deriveCertaintyTierFromClaim({
        claimKind: "observation",
        evidence: [{ sourceNature: "Observation" }],
      }),
    ).toBe("A");

    expect(
      deriveCertaintyTierFromClaim({
        claimKind: "assertion",
        evidence: [{ sourceNature: "Tradition" }],
      }),
    ).toBe("B");

    expect(
      deriveCertaintyTierFromClaim({
        claimKind: "hypothesis",
        evidence: [{ sourceNature: "UserHypothesis" }],
      }),
    ).toBe("C");

    expect(
      deriveCertaintyTierFromClaim({
        claimKind: "assertion",
        epistemic: { verification: "unverified" },
        evidence: [{ sourceNature: "AISuggestion" }],
      }),
    ).toBe("D");
  });

  it("validates all SacredSiteStratigraphyProfiles against the 7-item schema and resolves major sacred sites", () => {
    expect(SACRED_SITE_STRATIGRAPHY_PROFILES.length).toBeGreaterThanOrEqual(33);
    expect(new Set(SACRED_SITE_STRATIGRAPHY_PROFILES.map((p) => p.id)).size).toBe(
      SACRED_SITE_STRATIGRAPHY_PROFILES.length,
    );

    for (const profile of SACRED_SITE_STRATIGRAPHY_PROFILES) {
      expect(() => SacredSiteStratigraphyProfileSchema.parse(profile)).not.toThrow();
    }

    const munakata = resolveSpotStratigraphyProfile({ name: "宗像大社（辺津宮）" });
    expect(munakata?.id).toBe("stratigraphy-munakata-okinoshima");
    expect(munakata?.oldestAttestedRecord.sourceCategory).toBe("A");
    expect(munakata?.oldestAttestedRecord.certaintyTier).toBe("A");
    expect(munakata?.claimedOrigin.certaintyTier).toBe("B");

    const shikaumi = resolveSpotStratigraphyProfile({ name: "志賀海神社" });
    expect(shikaumi?.id).toBe("stratigraphy-shikaumi-jinja");
    expect(shikaumi?.claimedOrigin.sourceCategory).toBe("B");

    const itsukushima = resolveSpotStratigraphyProfile({ name: "嚴島神社" });
    expect(itsukushima?.id).toBe("stratigraphy-itsukushima-misen");

    const usa = resolveSpotStratigraphyProfile({ name: "宇佐神宮" });
    expect(usa?.id).toBe("stratigraphy-usa-omoto");

    const kashii = resolveSpotStratigraphyProfile({ name: "香椎宮" });
    expect(kashii?.id).toBe("stratigraphy-kashii-gu");
    expect(kashii?.oldestAttestedRecord.statement).toContain("橿日廟");

    const miyajidake = resolveSpotStratigraphyProfile({ name: "宮地嶽神社" });
    expect(miyajidake?.id).toBe("stratigraphy-miyajidake");
    expect(miyajidake?.oldestAttestedRecord.statement).toContain("宮地岳古墳");

    const sumiyoshi = resolveSpotStratigraphyProfile({ name: "筑前國一宮 住吉神社" });
    expect(sumiyoshi?.id).toBe("stratigraphy-sumiyoshi");

    const kora = resolveSpotStratigraphyProfile({ name: "高良大社" });
    expect(kora?.id).toBe("stratigraphy-kora-taisha");
    expect(kora?.archaeologyAndNaturalTarget.features.some((f) => f.includes("馬蹄石"))).toBe(true);
    expect(kora?.archaeologyAndNaturalTarget.features.some((f) => f.includes("神籠石"))).toBe(false);

    const izumo = resolveSpotStratigraphyProfile({ name: "出雲大社" });
    expect(izumo?.id).toBe("stratigraphy-izumo-taisha");
    expect(izumo?.oldestAttestedRecord.statement).toContain("杵築大社");

    const takachiho = resolveSpotStratigraphyProfile({ name: "高千穂神社" });
    expect(takachiho?.id).toBe("stratigraphy-takachiho");

    const kunisaki = resolveSpotStratigraphyProfile({ name: "両子寺" });
    expect(kunisaki?.id).toBe("stratigraphy-kunisaki-rokugo");

    const tsushima = resolveSpotStratigraphyProfile({ name: "和多都美神社" });
    expect(tsushima?.id).toBe("stratigraphy-tsushima-watatsumi");

    const iki = resolveSpotStratigraphyProfile({ name: "壱岐・月讀神社" });
    expect(iki?.id).toBe("stratigraphy-iki-tsukiyomi");

    const miwa = resolveSpotStratigraphyProfile({ name: "大神神社" });
    expect(miwa?.id).toBe("stratigraphy-miwa-oomiwa");

    const aso = resolveSpotStratigraphyProfile({ name: "阿蘇神社" });
    expect(aso?.id).toBe("stratigraphy-aso-jinja");
    expect(aso?.oldestAttestedRecord.sourceTitle).toContain("隋書");

    const ino = resolveSpotStratigraphyProfile({ name: "伊野天照皇大神宮" });
    expect(ino?.id).toBe("stratigraphy-ino-yamada-saigu");
    expect(ino?.oldestAttestedRecord.statement).toContain("山田邑");

    const chikushi = resolveSpotStratigraphyProfile({ name: "筑紫神社" });
    expect(chikushi?.id).toBe("stratigraphy-chikushi-jinja");
    expect(chikushi?.oldestAttestedRecord.sourceCategory).toBe("A");
    expect(chikushi?.claimedOrigin.statement).toContain("荒ぶる神");
    expect(chikushi?.archaeologyAndNaturalTarget.features.some((f) => f.includes("原田峠"))).toBe(true);

    const koseki = resolveSpotStratigraphyProfile({ name: "皇石宮・皇石神社" });
    expect(koseki?.id).toBe("stratigraphy-koseki-miya");
    expect(koseki?.oldestAttestedRecord.sourceCategory).toBe("A");
    expect(koseki?.oldestAttestedRecord.statement).toContain("享禄3年");
    expect(koseki?.claimedOrigin.statement).toContain("皇石");
    expect(koseki?.archaeologyAndNaturalTarget.features.some((f) => f.includes("鹿部山甕棺墓群"))).toBe(true);
    expect(koseki?.clanAndRouteContext.routeAndPoliticalContext).toContain("船原古墳");

    const taiso = resolveSpotStratigraphyProfile({ name: "太祖神社 下宮（太祖宮）" });
    expect(taiso?.id).toBe("stratigraphy-taiso-jinja");
    expect(taiso?.historicalNature).toBe("B_BEDROCK_CANDIDATE");
    expect(taiso?.formationModel).toBe("accumulated");
    expect(taiso?.oldestAttestedRecord.statement).toContain("太祖神楽");
    expect(taiso?.archaeologyAndNaturalTarget.features.some((f) => f.includes("大楠群"))).toBe(true);

    const homan = resolveSpotStratigraphyProfile({ name: "宝満神宮寺・根本山 宝満堂" });
    expect(homan?.id).toBe("stratigraphy-homan-shinguji");
    expect(homan?.historicalNature).toBe("C_LATER_RECONSTITUTION");
    expect(homan?.formationModel).toBe("conception_driven");
    expect(homan?.oldestAttestedRecord.statement).toContain("1994年");
    expect(homan?.formationAnalysis?.meaningOrigin).toContain("神示");

    const tonogami = resolveSpotStratigraphyProfile({ name: "戸上神社（本宮・上宮遥拝）" });
    expect(tonogami?.id).toBe("stratigraphy-tonogami-jinja");
    expect(tonogami?.historicalNature).toBe("B_BEDROCK_CANDIDATE");
    expect(tonogami?.oldestAttestedRecord.statement).toContain("戸上山三大社権現治願覚書");
    expect(tonogami?.archaeologyAndNaturalTarget.features.some((f) => f.includes("戸上山"))).toBe(true);

    const mekari = resolveSpotStratigraphyProfile({ name: "和布刈神社" });
    expect(mekari?.id).toBe("stratigraphy-mekari-jinja");
    expect(mekari?.historicalNature).toBe("A_BEDROCK_CONTINUITY");
    expect(mekari?.oldestAttestedRecord.statement).toContain("和布刈神事");
    expect(mekari?.archaeologyAndNaturalTarget.features.some((f) => f.includes("早鞆の瀬戸"))).toBe(true);

    const koso = resolveSpotStratigraphyProfile({ name: "甲宗八幡宮" });
    expect(koso?.id).toBe("stratigraphy-koso-hachimangu");
    expect(koso?.historicalNature).toBe("B_BEDROCK_CANDIDATE");
    expect(koso?.oldestAttestedRecord.sourceCategory).toBe("A");
    expect(koso?.oldestAttestedRecord.statement).toContain("門司関六ヶ郷総田数注文写");

    const awashima = resolveSpotStratigraphyProfile({ name: "淡島神社（門司）" });
    expect(awashima?.id).toBe("stratigraphy-awashima-jinja-moji");
    expect(awashima?.historicalNature).toBe("C_LATER_RECONSTITUTION");
    expect(awashima?.claimedOrigin.statement).toContain("紀伊国加太淡嶋神社");
    expect(awashima?.archaeologyAndNaturalTarget.features.some((f) => f.includes("針塚"))).toBe(true);

    const dazaifu = resolveSpotStratigraphyProfile({ name: "太宰府天満宮" });
    expect(dazaifu?.id).toBe("stratigraphy-dazaifu-tenmangu");
    expect(dazaifu?.historicalNature).toBe("B_BEDROCK_CANDIDATE");
    expect(dazaifu?.oldestAttestedRecord.sourceCategory).toBe("A");
    expect(dazaifu?.oldestAttestedRecord.statement).toContain("菅原道真");
    expect(dazaifu?.archaeologyAndNaturalTarget.features.some((f) => f.includes("志賀社"))).toBe(true);

    const ojojinja = resolveSpotStratigraphyProfile({ name: "王城神社" });
    expect(ojojinja?.id).toBe("stratigraphy-tonokoga-ojo-jinja");
    expect(ojojinja?.historicalNature).toBe("B_BEDROCK_CANDIDATE");
    expect(ojojinja?.oldestAttestedRecord.sourceCategory).toBe("A");
    expect(ojojinja?.oldestAttestedRecord.statement).toContain("小早川隆景");
    expect(ojojinja?.archaeologyAndNaturalTarget.features.some((f) => f.includes("真魚箸"))).toBe(true);

    const enokisha = resolveSpotStratigraphyProfile({ name: "榎社（府の南館・神幸式御旅所）" });
    expect(enokisha?.id).toBe("stratigraphy-enoki-sha");
    expect(enokisha?.historicalNature).toBe("B_BEDROCK_CANDIDATE");
    expect(enokisha?.oldestAttestedRecord.sourceCategory).toBe("A");
    expect(enokisha?.oldestAttestedRecord.statement).toContain("大江匡房");
    expect(enokisha?.archaeologyAndNaturalTarget.features.some((f) => f.includes("浄妙尼"))).toBe(true);
    expect(enokisha?.archaeologyAndNaturalTarget.features.some((f) => f.includes("神輿休石"))).toBe(true);
  });


  it("validates all REGIONAL_COMPARISON_ENTRIES and SOURCE_TRADITION_COMPARISON_ENTRIES against their schemas", () => {
    expect(REGIONAL_COMPARISON_ENTRIES.length).toBeGreaterThanOrEqual(6);
    for (const entry of REGIONAL_COMPARISON_ENTRIES) {
      expect(() => RegionalComparisonEntrySchema.parse(entry)).not.toThrow();
      expect(entry.regions.length).toBeGreaterThanOrEqual(3);
    }

    // 新規追加された粕屋・須恵・若杉山麓の地域間比較エントリの個別検証 (Issue #33)
    const productionCorridor = REGIONAL_COMPARISON_ENTRIES.find(
      (e) => e.id === "comp-ancient-production-administrative-corridors",
    );
    expect(productionCorridor).toBeDefined();
    expect(productionCorridor?.regions).toContain("粕屋・須恵（阿恵官衙・須恵器窯跡群）");
    expect(productionCorridor?.regions).toContain("春日（奴国・須玖岡本・青銅器鋳造）");
    expect(productionCorridor?.difference).toContain("阿恵官衙");

    const mountainCult = REGIONAL_COMPARISON_ENTRIES.find(
      (e) => e.id === "comp-mountain-sanctuary-and-lowland-shrine",
    );
    expect(mountainCult).toBeDefined();
    expect(mountainCult?.regions).toContain("粕屋・若杉山（太祖神社下宮・若杉奥之院・宝満神宮寺）");
    expect(mountainCult?.regions).toContain("太宰府・宝満山（竈門神社・宝満修験）");
    expect(mountainCult?.difference).toContain("宝満神宮寺");

    expect(SOURCE_TRADITION_COMPARISON_ENTRIES.length).toBeGreaterThanOrEqual(4);
    expect(new Set(SOURCE_TRADITION_COMPARISON_ENTRIES.map((e) => e.id)).size).toBe(
      SOURCE_TRADITION_COMPARISON_ENTRIES.length,
    );
    for (const entry of SOURCE_TRADITION_COMPARISON_ENTRIES) {
      expect(() => SourceTraditionComparisonEntrySchema.parse(entry)).not.toThrow();
      expect(entry.categoryABedrock.certaintyTier).toBe("A");
      expect(entry.categoryBTradition.certaintyTier).toBe("B");
      expect(entry.categoryCContested.certaintyTier).toBe("D");
    }
  });

  it("retains packCategory and 6-viewpoint regionalComparisons on enriched packs and classifies all registeredLensTopics", () => {
    expect(munakataOkinoshimaSacredLandscapePack.packCategory).toBe("sacred-landscape-pack");
    expect(munakataOkinoshimaSacredLandscapePack.regionalComparisons).toHaveLength(1);
    expect(munakataOkinoshimaSacredLandscapePack.regionalComparisons[0]?.alternativeExplanation).toContain(
      "伊都岐嶋",
    );

    expect(izumoKunitsukamiPack.packCategory).toBe("genealogy-pack");
    expect(izumoKunitsukamiPack.regionalComparisons).toHaveLength(1);
    expect(izumoKunitsukamiPack.sources[0]?.compilationEra).toContain("712年");

    const categories = new Set(registeredLensTopics.map((t) => t.packCategory));
    expect(categories.has("source-pack")).toBe(true);
    expect(categories.has("regional-pack")).toBe(true);
    expect(categories.has("genealogy-pack")).toBe(true);
    expect(categories.has("sacred-landscape-pack")).toBe(true);
  });

  it("validates HistoricalNatureLabel, LandscapeFormationModel, and LandscapeFormationAnalysis schemas", () => {
    expect(HistoricalNatureLabelSchema.parse("A_BEDROCK_CONTINUITY")).toBe("A_BEDROCK_CONTINUITY");
    expect(HistoricalNatureLabelSchema.parse("B_BEDROCK_CANDIDATE")).toBe("B_BEDROCK_CANDIDATE");
    expect(HistoricalNatureLabelSchema.parse("C_LATER_RECONSTITUTION")).toBe("C_LATER_RECONSTITUTION");
    expect(HistoricalNatureLabelSchema.parse("U_UNDETERMINED")).toBe("U_UNDETERMINED");
    expect(() => HistoricalNatureLabelSchema.parse("INVALID")).toThrow();

    expect(HISTORICAL_NATURE_META.A_BEDROCK_CONTINUITY.label).toContain("古層継承");
    expect(HISTORICAL_NATURE_META.B_BEDROCK_CANDIDATE.label).toContain("古層伝承地");
    expect(HISTORICAL_NATURE_META.B_BEDROCK_CANDIDATE.label).not.toContain("古層候補");
    expect(HISTORICAL_NATURE_META.C_LATER_RECONSTITUTION.label).toContain("後世再構成");

    expect(LandscapeFormationModelSchema.parse("accumulated")).toBe("accumulated");
    expect(LandscapeFormationModelSchema.parse("conception_driven")).toBe("conception_driven");
    expect(LandscapeFormationModelSchema.parse("reorganized")).toBe("reorganized");
    expect(LandscapeFormationModelSchema.parse("composite")).toBe("composite");
    expect(LandscapeFormationModelSchema.parse("undetermined")).toBe("undetermined");
    expect(() => LandscapeFormationModelSchema.parse("invalid")).toThrow();

    expect(LANDSCAPE_FORMATION_META.conception_driven.label).toBe("構想先行型");

    const analysis = LandscapeFormationAnalysisSchema.parse({
      meaningOrigin: "教祖の啓示（神示）",
      elementsIntroduction: "1994年以降に三ツ鳥居形式の鳥居・綾杉植樹等を新造・配置",
      presentationMethod: "神仏習合の参拝空間構成と作法手順の提示",
      ritualPracticeOrigin: "聖水3回・唱句10回等の定型化",
      spatialExperience: "清潔で巡りやすい短動線配置",
      formationVisibility: "教団資料にて平成以降の造営であることを公称",
    });
    expect(analysis.meaningOrigin).toBe("教祖の啓示（神示）");
  });
});


