import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { Claim } from "@/domain/knowledge/schema";
import {
  auditStratumGovernance,
  isCalendarTimeWithinStratumBounds,
  isNonPrehistoricSpotForL1Kind,
  isUmbrellaCrossSpotClaimForSpot,
} from "./stratum-governance";
import {
  CHRONOLOGICAL_STRATA,
  STRATUM_EVIDENCE_RULES,
  buildClaimsByIdMap,
  getSpotStratumDetailReport,
  isClaimEvidenceExemptOrNegated,
  resolveNonStratumReason,
} from "./stratum-types";
import { resolveSpotStratigraphyProfile } from "@/domain/knowledge/stratigraphy-profiles";
import type { ReviewAtlasSpot } from "./types";

describe("ADR-0030 STRATUM Governance Auditor (地層判定ガバナンス監査)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claims = publishedDataset.claims as Claim[];

  it("validates structured calendar year bounds across all 5 strata", () => {
    expect(isCalendarTimeWithinStratumBounds(250, 300, "animism")).toBe(true);
    expect(isCalendarTimeWithinStratumBounds(660, 678, "animism")).toBe(false);
    expect(isCalendarTimeWithinStratumBounds(660, 678, "ancient-state")).toBe(true);
    expect(isCalendarTimeWithinStratumBounds(660, 678, "syncretism")).toBe(false);
    expect(isCalendarTimeWithinStratumBounds(927, 927, "ritsuryo")).toBe(true);
    expect(isCalendarTimeWithinStratumBounds(1869, 1869, "ritsuryo")).toBe(false);
    expect(isCalendarTimeWithinStratumBounds(1655, 1660, "modern-reconstruction")).toBe(true);
    expect(isCalendarTimeWithinStratumBounds(1655, 1660, "syncretism")).toBe(false);
  });

  it("detects umbrella cross-spot claims regardless of claimKind (synthesis / observation / hypothesis)", () => {
    const umbrellaClaim = {
      schemaVersion: "0.2.0",
      id: "claim-synthetic-umbrella",
      statement: "広域まとめ記述",
      subject: { name: "福岡市博物館", type: "Place" },
      predicate: "summarizes",
      object: { kind: "literal", value: "summary" },
      qualifiers: {},
      claimKind: "hypothesis",
      originType: "imported",
      reviewStatus: "confirmed",
      epistemic: { verification: "personal-evidence", modality: "interpretive" },
      temporalScope: "historical_target",
      historicalTime: { kind: "named", label: "古代〜現代", precision: "broad-range" },
      places: [
        { name: "福岡市博物館", role: "observed_place" },
        { name: "水城", role: "observed_place" },
        { name: "金印公園", role: "observed_place" },
      ],
      evidence: [],
      createdAt: "2026-11-22T00:00:00Z",
    } as unknown as Claim;

    expect(isUmbrellaCrossSpotClaimForSpot(umbrellaClaim, { id: "spot-kin-in-park", name: "金印公園" })).toBe(true);
    expect(
      isUmbrellaCrossSpotClaimForSpot(umbrellaClaim, { id: "spot-fukuoka-city-museum", name: "福岡市博物館" }),
    ).toBe(false);
  });

  it("flags non-prehistoric spot names/kinds against L1 spot_kind auto-matching", () => {
    expect(isNonPrehistoricSpotForL1Kind({ name: "国史跡 船原古墳", kind: "遺跡・国史跡・金銅製馬具" })).toBe(true);
    expect(isNonPrehistoricSpotForL1Kind({ name: "大宰府客館跡", kind: "古代官衙遺跡・迎賓施設" })).toBe(true);
    expect(isNonPrehistoricSpotForL1Kind({ name: "香椎潟 万葉歌碑", kind: "記念碑・文学遺跡" })).toBe(true);
    expect(isNonPrehistoricSpotForL1Kind({ name: "平塚川添遺跡", kind: "遺跡・歴史公園" })).toBe(false);
  });

  it("detects unsafe bare substring patterns when injected into rules", () => {
    const injectedRules = {
      ...STRATUM_EVIDENCE_RULES,
      syncretism: {
        ...STRATUM_EVIDENCE_RULES.syncretism,
        claimEvidencePatterns: [...STRATUM_EVIDENCE_RULES.syncretism.claimEvidencePatterns, /祇園/, /山城/],
      },
    };
    const report = auditStratumGovernance({ spots: [], claims: [], rules: injectedRules });
    expect(report.unsafeRegexRuleViolations.length).toBeGreaterThanOrEqual(2);
  });

  it("detects multi-precinct primary sharing when a single profile claims two distinct precincts (ADR-0030 Criterion 5)", () => {
    const jogu = spots.find((s) => s.id === "spot-kamado-jinja-jogu")!;
    const gegu = spots.find((s) => s.id === "spot-kamado-jinja-gegu")!;
    const joguProfile = resolveSpotStratigraphyProfile(jogu)!;
    const sharedMultiPrecinctProfile = {
      ...joguProfile,
      id: "stratigraphy-synthetic-shared-multi-precinct",
      primarySpotIds: [jogu.id, gegu.id],
      targetSpotIds: [jogu.id, gegu.id],
    };

    const report = auditStratumGovernance({
      spots: [jogu, gegu],
      claims,
      profiles: [sharedMultiPrecinctProfile],
    });
    expect(report.multiPrecinctPrimaryViolations).toHaveLength(1);
    expect(report.multiPrecinctPrimaryViolations[0]?.profileId).toBe(
      "stratigraphy-synthetic-shared-multi-precinct",
    );
    expect(report.multiPrecinctPrimaryViolations[0]?.spotIds).toEqual(
      expect.arrayContaining([jogu.id, gegu.id]),
    );
  });

  it("prevents Category-C claimedOrigin legends from triggering L1/L2 ancient strata (ADR-0030 Criterion 6)", () => {
    const gegu = spots.find((s) => s.id === "spot-kamado-jinja-gegu")!;
    const geguProfile = resolveSpotStratigraphyProfile(gegu)!;
    expect(geguProfile.claimedOrigin.sourceCategory).toBe("C");
    expect(geguProfile.claimedOrigin.statement).toContain("神功皇后");

    const claimsById = buildClaimsByIdMap(claims);
    const report = getSpotStratumDetailReport(gegu, CHRONOLOGICAL_STRATA, { claimsById });
    const matchedCodes = report.matchedLayers.map((l) => l.code);
    expect(matchedCodes).not.toContain("animism");
    expect(matchedCodes).not.toContain("ancient-state");
    expect(matchedCodes).toEqual(
      expect.arrayContaining(["ritsuryo", "syncretism", "modern-reconstruction"]),
    );
  });

  it("locks all 9 ADR-0030 governance metrics at ZERO violations across the entire live Atlas dataset (#50 + L1/L2 3-tier grounding)", () => {
    const report = auditStratumGovernance({ spots, claims });
    expect(report.calendarYearViolations).toEqual([]);
    expect(report.umbrellaClaimBleedViolations).toEqual([]);
    expect(report.kindMismatchViolations).toEqual([]);
    expect(report.unsafeRegexRuleViolations).toEqual([]);
    expect(report.archetypeSubstringViolations).toEqual([]);
    expect(report.multiPrecinctPrimaryViolations).toEqual([]);
    expect(report.categoryCClaimedOriginAncientViolations).toEqual([]);
    expect(report.l1FolkNatureInflationViolations).toEqual([]);
    expect(report.l2LaterLegendInflationViolations).toEqual([]);
  });

  it("enforces ADR-0030 Criterion 7 & ADR-0032: purifies L1 to archaeological (A) and 8th-century classical texts (B) while isolating folk/medieval nature elements to Tier C", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const l1Of = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      const report = getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById });
      return report.details.find((d) => d.layer.code === "animism")!;
    };

    // 重みA: 考古物証・物理的磐座/神体山（L1成立）
    const munakataL1 = l1Of("munakata-taisha");
    expect(munakataL1.matched).toBe(true);
    expect(munakataL1.groundingTier).toBe("A_ARCHAEOLOGICAL");

    const sumiyoshiL1 = l1Of("spot-sumiyoshi-hakata");
    expect(sumiyoshiL1.matched).toBe(true);
    expect(sumiyoshiL1.groundingTier).toBe("A_ARCHAEOLOGICAL");

    // 重みB: 8世紀以前の基礎文献（記紀・古代風土記・万葉集）による自然神信仰（L1成立）
    const chikushiL1 = l1Of("spot-entity-20c6c6a47c1356d70583");
    expect(chikushiL1.matched).toBe(true);
    expect(chikushiL1.groundingTier).toBe("B_ANCIENT_TEXTUAL");

    const shikaumiL1 = l1Of("spot-shikaumi-jinja");
    expect(shikaumiL1.matched).toBe(true);
    expect(shikaumiL1.groundingTier).toBe("B_ANCIENT_TEXTUAL");
    expect(shikaumiL1.referenceBasis?.matchedToken).toBe("お潮井");

    // 中世以降の聖樹・洞穴・巨岩伝承（香椎宮綾杉・宇美神木・和布刈巨岩・天開稲荷奥の院）およびお潮井・霊石は
    // 時代層 L1 重みC（層数外参考枠）に分離され、直交軸「祈り層 P1」側で結晶する
    for (const [spotId, tokenPattern] of [
      ["spot-kashii-gu", /綾杉/],
      ["spot-umi-hachimangu", /湯蓋の森|神木/],
      ["spot-mekari-jinja", /注連縄が掛けられた巨岩/],
      ["spot-tenkai-inari-okunoin", /巨石で組まれた洞穴/],
      ["spot-hakozaki-gu", /お潮井/],
      ["spot-najima-jinja", /帆柱石/],
      ["spot-taiso-jinja-gegu", /巨樹/],
      ["spot-nata-shikishiki", /お潮井/],
      ["spot-wada-hachimangu", /刻線の石/],
      ["spot-dazaifu-tenmangu", /御神木/],
    ] as const) {
      const l1 = l1Of(spotId);
      expect(l1.matched, `${spotId} must not inflate chronological L1 from Tier C nature worship`).toBe(false);
      expect(l1.groundingTier).toBe("C_FOLK_NATURE_TRADITION");
      expect(l1.referenceBasis?.matchedToken).toMatch(tokenPattern);
    }

    // バグ再発防止: 水城（664年防衛土塁）・宮島大元神社（宇佐KN-002誤紐付け除去）・亀石坊跡（修験僧坊名）がL1へ誤流入しないこと
    expect(l1Of("spot-mizuki-fortification").matched).toBe(false);
    expect(l1Of("spot-import-93854014").matched).toBe(false);
    expect(l1Of("spot-homan-kameishibo-rock-hotel").referenceBasis).toBeUndefined();

    // 静的ルール監査: お潮井・神木を L1 成立ルールへ逆流させた場合は即座に検知されること
    const injectedAnimismRules = {
      ...STRATUM_EVIDENCE_RULES,
      animism: {
        ...STRATUM_EVIDENCE_RULES.animism,
        claimEvidencePatterns: [...STRATUM_EVIDENCE_RULES.animism.claimEvidencePatterns, /お潮井/],
      },
    };
    const injectedReport = auditStratumGovernance({ spots: [], claims: [], rules: injectedAnimismRules });
    expect(injectedReport.unsafeRegexRuleViolations.some((v) => v.stratumCode === "animism")).toBe(true);
  });

  it("enforces ADR-0030 Criterion 8: separates L2 archaeology (A) & 8th-century texts (B) from later legends/deity lists (C) and guards against 筑前国続風土記", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const l2Of = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      const report = getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById });
      return report.details.find((d) => d.layer.code === "ancient-state")!;
    };

    // 重みA: 古墳・古代山城・威信財
    expect(l2Of("spot-gionyama-kofun").matched).toBe(true);
    expect(l2Of("spot-gionyama-kofun").groundingTier).toBe("A_ARCHAEOLOGICAL");
    expect(l2Of("spot-mizuki-fortification").matched).toBe(true);
    expect(l2Of("spot-mizuki-fortification").groundingTier).toBe("A_ARCHAEOLOGICAL");

    // 重みB: 8世紀以前の基礎文献（記紀・古代風土記・万葉集・続日本紀）
    expect(l2Of("spot-kashii-gu").matched).toBe(true);
    expect(l2Of("spot-kashii-gu").groundingTier).toBe("B_ANCIENT_TEXTUAL");
    expect(l2Of("spot-kashii-furumiya-shrine").matched).toBe(true);
    expect(l2Of("spot-kashii-furumiya-shrine").groundingTier).toBe("B_ANCIENT_TEXTUAL");

    // 重みC: 後世社伝（神功皇后・応神天皇等）や現行祭神名列挙のみはL2層数外・参考枠へ分離
    for (const spotId of [
      "spot-umi-hachimangu",
      "spot-hakozaki-gu",
      "spot-najima-jinja",
      "spot-taiso-jinja-gegu",
      "spot-dazaifu-tenmangu",
      "spot-wada-hachimangu",
    ]) {
      const l2 = l2Of(spotId);
      expect(l2.matched, `${spotId} must not inflate L2 from later legend/deity list`).toBe(false);
      expect(l2.groundingTier).toBe("C_LATER_LEGEND_TRADITION");
      expect(l2.referenceBasis).toBeDefined();
    }

    // 静的ルール監査: 裸の /風土記/ や /神功皇后/ を L2 成立ルールへ逆流させた場合は即座に検知されること
    const injectedL2Rules = {
      ...STRATUM_EVIDENCE_RULES,
      "ancient-state": {
        ...STRATUM_EVIDENCE_RULES["ancient-state"],
        claimEvidencePatterns: [...STRATUM_EVIDENCE_RULES["ancient-state"].claimEvidencePatterns, /風土記/, /神功皇后/],
      },
    };
    const injectedL2Report = auditStratumGovernance({ spots: [], claims: [], rules: injectedL2Rules });
    expect(
      injectedL2Report.unsafeRegexRuleViolations.filter((v) => v.stratumCode === "ancient-state").length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("verifies horizontal cleanup of L1 spot_kind and L4 umbrella Claim false positives across Atlas (#50)", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const matchedCodesOf = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      return getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById }).matchedLayers.map(
        (l) => l.code,
      );
    };

    // 非先史遺構（古墳・古代官衙・文学歌碑）が spot_kind「遺跡」部分一致で L1 先史層へ漏洩しないこと
    expect(matchedCodesOf("spot-funabaru-kofun")).not.toContain("animism");
    expect(matchedCodesOf("spot-dazaifu-kyakukan")).not.toContain("animism");
    expect(matchedCodesOf("spot-kashiigata-manyo-monument")).not.toContain("animism");

    // 広域まとめ Claim（福岡市博物館・香椎宮主語）が水城・金印公園・香椎潟歌碑へ L4 中世層を漏洩させないこと
    expect(matchedCodesOf("spot-mizuki-fortification")).not.toContain("syncretism");
    expect(matchedCodesOf("spot-kin-in-park")).not.toContain("syncretism");
    expect(matchedCodesOf("spot-kashiigata-manyo-monument")).not.toContain("syncretism");
  });

  it("classifies historical battlefields, harbors, folk shrines, and literary monuments declaratively while separating scenic & area spots", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const reportOf = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      return {
        spot: spot!,
        report: getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById }),
      };
    };

    // 歴史的実態を持つ地点が宣言的ルールで適切な地層へ分類されること
    expect(reportOf("spot-moko-zuka").report.matchedLayers.map((l) => l.code)).toEqual(
      expect.arrayContaining(["syncretism", "modern-reconstruction"]),
    );
    expect(reportOf("spot-import-dcb38264").report.matchedLayers.map((l) => l.code)).toContain(
      "modern-reconstruction",
    );
    expect(reportOf("spot-import-25b5bc32").report.matchedLayers.map((l) => l.code)).toContain(
      "modern-reconstruction",
    );
    expect(reportOf("spot-sarutahiko-koshinzuka-kashii").report.matchedLayers.map((l) => l.code)).toContain(
      "modern-reconstruction",
    );
    expect(reportOf("spot-oyamatsumi-jinja-taniyama").report.matchedLayers.map((l) => l.code)).toContain(
      "modern-reconstruction",
    );
    expect(reportOf("spot-shita-hara-otoshigami").report.matchedLayers.map((l) => l.code)).toContain(
      "modern-reconstruction",
    );
    expect(reportOf("spot-kashiigata-manyo-monument").report.matchedLayers.map((l) => l.code)).toContain(
      "ancient-state",
    );

    // 自然景勝・広域参照点・商業地区が under_investigation に混入せず適切な NonStratumReason で分離されること
    const reasonOf = (spotId: string) => {
      const { spot } = reportOf(spotId);
      return resolveNonStratumReason(spot, resolveSpotStratigraphyProfile(spot));
    };
    expect(reasonOf("spot-kikugahama")).toBe("scenic_landscape");
    expect(reasonOf("spot-senjojiki-nagato")).toBe("scenic_landscape");
    expect(reasonOf("spot-import-08ac9840")).toBe("area_context");
    expect(reasonOf("spot-import-4f91bc94")).toBe("modern_infrastructure");
  });

  it("enforces flat chronological standards across all spots without historicalTime.label-only inflation (Phase 1 & 2 guard)", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const matchedCodesOf = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      return getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById }).matchedLayers.map(
        (l) => l.code,
      );
    };

    // 全246スポットで historicalTime.label のみによる claim_observation 成立が存在しないこと
    for (const spot of spots) {
      const report = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, { claimsById });
      for (const detail of report.details) {
        if (!detail.matched || detail.basis?.kind !== "claim_observation") continue;
        const claim = detail.basis.claimId ? claimsById.get(detail.basis.claimId) : undefined;
        expect(claim, `${spot.id} ${detail.layer.code} claim_observation missing claim`).toBeDefined();
        const rule = STRATUM_EVIDENCE_RULES[detail.layer.code];
        const hasDirectStatementMatch = rule.claimEvidencePatterns.some((pattern) => {
          const m = claim!.statement.match(pattern);
          return Boolean(
            m && !isClaimEvidenceExemptOrNegated(claim!.statement, detail.layer.code, m[0]),
          );
        });
        expect(
          hasDirectStatementMatch,
          `${spot.id} (${spot.name}) ${detail.layer.code} matched without direct non-exempt claim.statement pattern`,
        ).toBe(true);
      }
    }

    expect(matchedCodesOf("spot-sumiyoshi-shiga-sha")).not.toContain("ritsuryo");
    expect(matchedCodesOf("spot-takasugi-grave")).toEqual(["modern-reconstruction"]);
    expect(matchedCodesOf("spot-kin-in-park")).toEqual(["ancient-state"]);
    expect(matchedCodesOf("spot-mishima-shrine")).toEqual(["animism", "modern-reconstruction"]);
    expect(
      getSpotStratumDetailReport(spots.find((s) => s.id === "spot-mishima-shrine")!, CHRONOLOGICAL_STRATA, { claimsById })
        .details.find((d) => d.layer.code === "animism")?.groundingTier,
    ).toBe("A_ARCHAEOLOGICAL");
    expect(matchedCodesOf("spot-hamao-shrine")).not.toContain("animism");
    expect(matchedCodesOf("spot-gekko-jinja")).toEqual(["syncretism", "modern-reconstruction"]);
    expect(matchedCodesOf("spot-ino-tenshoko-daijingu")).toEqual([
      "ancient-state",
      "ritsuryo",
      "syncretism",
      "modern-reconstruction",
    ]);
    expect(matchedCodesOf("spot-koseki-miya")).toEqual([
      "animism",
      "syncretism",
      "modern-reconstruction",
    ]);
    expect(matchedCodesOf("spot-yodohime-jinja")).toEqual([
      "ritsuryo",
      "syncretism",
      "modern-reconstruction",
    ]);
    expect(matchedCodesOf("spot-umi-hachimangu")).toEqual([
      "syncretism",
      "modern-reconstruction",
    ]);
    expect(matchedCodesOf("spot-kuri-sozui-kofun")).toEqual(["ancient-state", "syncretism"]);
    expect(matchedCodesOf("spot-nabatake-matsurokan")).toEqual(["animism"]);
  });

  it("isolates 4+ place umbrella claims including subject reverse bleed and recovers L1/L4/L5 chronological omissions accurately", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const reportOf = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      return getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById });
    };
    const matchedCodesOf = (spotId: string) => reportOf(spotId).matchedLayers.map((l) => l.code);

    const claimMoji019 = claimsById.get("claim-moji-019");
    const claimDazaifu024 = claimsById.get("claim-dazaifu-024");
    expect(claimMoji019).toBeDefined();
    expect(claimDazaifu024).toBeDefined();
    expect(isUmbrellaCrossSpotClaimForSpot(claimMoji019!, { id: "spot-awashima-jinja-moji", name: "淡島神社（門司）" })).toBe(true);
    expect(isUmbrellaCrossSpotClaimForSpot(claimDazaifu024!, { id: "spot-dazaifu-kyakukan", name: "大宰府客館跡" })).toBe(true);

    expect(matchedCodesOf("spot-dazaifu-kyakukan")).toEqual(["ancient-state", "ritsuryo"]);
    expect(matchedCodesOf("spot-enoki-sha")).toEqual(["ritsuryo", "syncretism"]);
    expect(matchedCodesOf("spot-dazaifu-tenmangu")).toEqual(["ritsuryo", "syncretism", "modern-reconstruction"]);
    expect(matchedCodesOf("spot-ojo-jinja-tonokoga")).toEqual(["ancient-state", "syncretism", "modern-reconstruction"]);
    expect(matchedCodesOf("spot-koseki-oki-no-ido")).toEqual(["modern-reconstruction"]);
    expect(matchedCodesOf("spot-awashima-jinja-moji")).toEqual(["modern-reconstruction"]);

    // Semantics-First chronological rescues (independent profiles + L1 maritime + L4 medieval eras + L5 community/chronicle/Meiji/Taisho/Showa)
    const tenkaiReport = reportOf("spot-tenkai-inari-okunoin");
    expect(tenkaiReport.matchedLayers.map((l) => l.code)).toEqual(["syncretism"]);
    expect(tenkaiReport.details.find((d) => d.layer.code === "animism")?.matched).toBe(false);
    expect(tenkaiReport.details.find((d) => d.layer.code === "animism")?.groundingTier).toBe("C_FOLK_NATURE_TRADITION");

    expect(matchedCodesOf("spot-nata-shikishiki")).toEqual(["modern-reconstruction"]);
    expect(matchedCodesOf("spot-hebi-hachiman")).toContain("syncretism");
    expect(matchedCodesOf("kumano-magaibutsu")).toContain("modern-reconstruction");
    expect(matchedCodesOf("spot-kashii-furumiya-shrine")).toContain("modern-reconstruction");
    expect(matchedCodesOf("spot-homan-kameishibo-rock-hotel")).toContain("modern-reconstruction");

    const miyajimaOmotoReport = reportOf("spot-import-93854014");
    expect(miyajimaOmotoReport.matchedLayers.map((l) => l.code)).toEqual([
      "syncretism",
      "modern-reconstruction",
    ]);
    expect(miyajimaOmotoReport.details.find((d) => d.layer.code === "animism")?.matched).toBe(false);
  });

  it("enforces ADR-0030 Criterion 9: grounds 7 verified Layer-2 profiles without ancient inflation and preserves 2 unattested shrines honestly as 時? (E=0)", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const reportOf = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      return getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById });
    };
    const matchedCodesOf = (spotId: string) => reportOf(spotId).matchedLayers.map((l) => l.code);

    // 7 shrines grounded via official/authoritative/gazetteer Layer 2 profiles (strictly L4/L5, zero L1-L3 inflation)
    expect(matchedCodesOf("spot-import-fec07e77")).toEqual(["syncretism", "modern-reconstruction"]);
    expect(matchedCodesOf("spot-import-d053db18")).toEqual(["syncretism"]);
    expect(matchedCodesOf("spot-import-d739d15a")).toEqual(["syncretism", "modern-reconstruction"]);
    expect(matchedCodesOf("spot-import-368d8f47")).toEqual(["syncretism", "modern-reconstruction"]);
    expect(matchedCodesOf("spot-wajiro-yonsha")).toEqual(["modern-reconstruction"]);
    expect(matchedCodesOf("spot-umi-obiegaura-okumiya")).toEqual(["modern-reconstruction"]);
    expect(matchedCodesOf("spot-taniyama-hachimangu")).toEqual(["modern-reconstruction"]);

    // Umi Okumiya resolves to its own independent profile, never copying main shrine's Heian/medieval history
    const umiOkumiya = spots.find((s) => s.id === "spot-umi-obiegaura-okumiya")!;
    expect(resolveSpotStratigraphyProfile(umiOkumiya)?.id).toBe("stratigraphy-umi-obiegaura-okumiya");

    // Rule ④: Genuinely unattested traditional shrines remain honestly E=0 (時?) with Tier C references only
    for (const unattestedId of ["spot-hamao-shrine", "spot-yakuoji-shirahige"]) {
      const rep = reportOf(unattestedId);
      expect(rep.matchedCount, `${unattestedId} must remain honestly E=0 (時?)`).toBe(0);
      expect(rep.hasTierCReference).toBe(true);
    }
  });

  it("enforces Issue #78 Wave 1: independent Layer-2 profiles for 12 okumiya/important-cultural-property/major shrines without cross-era false positives", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const matchedCodesOf = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      return getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById }).matchedLayers.map((l) => l.code);
    };

    // 4 former sharedRef sanctuaries now resolve independently
    const independentChecks: ReadonlyArray<readonly [string, string, readonly string[]]> = [
      ["spot-import-ce8f62f9", "stratigraphy-miyajima-miyama-jinja", ["animism", "syncretism", "modern-reconstruction"]],
      ["spot-dazaifu-shiga-sha", "stratigraphy-dazaifu-shiga-sha", ["syncretism", "modern-reconstruction"]],
      ["omoto-jinja", "stratigraphy-usa-omoto-jinja", ["animism", "syncretism", "modern-reconstruction"]],
      ["kumano-magaibutsu", "stratigraphy-kumano-magaibutsu", ["syncretism", "modern-reconstruction"]],
      ["spot-kashii-furumiya-shrine", "stratigraphy-kashii-furumiya-shrine", ["ancient-state", "modern-reconstruction"]],
      ["spot-nata-shikishiki", "stratigraphy-nata-shikishiki-jinja", ["modern-reconstruction"]],
      ["spot-entity-0c392070234e783c7103", "stratigraphy-sazareishi-jinja", ["animism", "modern-reconstruction"]],
      ["spot-entity-a53cfb5c6869c4a342d4", "stratigraphy-kasuga-kumano-jinja", ["animism", "syncretism", "modern-reconstruction"]],
      ["spot-mishima-shrine", "stratigraphy-mishima-shrine", ["animism", "modern-reconstruction"]],
      ["spot-kashii-tongu", "stratigraphy-kashii-tongu", ["ancient-state", "modern-reconstruction"]],
      ["spot-kashii-makioto-shrine", "stratigraphy-kashii-makioto-shrine", ["syncretism", "modern-reconstruction"]],
      ["spot-sumiyoshi-shiga-sha", "stratigraphy-hakata-sumiyoshi-shiga-sha", ["ancient-state", "modern-reconstruction"]],
    ];

    for (const [spotId, expectedProfileId, expectedCodes] of independentChecks) {
      const spot = spots.find((s) => s.id === spotId)!;
      expect(resolveSpotStratigraphyProfile(spot)?.id, `${spotId} profile id`).toBe(expectedProfileId);
      expect(matchedCodesOf(spotId), `${spotId} strata`).toEqual([...expectedCodes]);
    }
  });

  it("enforces Issue #79 Wave 2: authoritative Layer-2 audit for remaining 29 sanctuaries (26 independent profiles + 2 canonical Hisayama satellites + 1 honest minimal guard)", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const matchedCodesOf = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      return getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById }).matchedLayers.map((l) => l.code);
    };

    const independentWave2: ReadonlyArray<readonly [string, string, readonly string[]]> = [
      ["spot-homan-chugu-ato", "stratigraphy-homan-chugu-ato", ["syncretism", "modern-reconstruction"]],
      ["spot-homan-kameishibo-rock-hotel", "stratigraphy-homan-saiindani-kameishibo", ["syncretism", "modern-reconstruction"]],
      ["spot-kora-san-honbo-ato", "stratigraphy-korasan-honbo-ato", ["syncretism", "modern-reconstruction"]],
      ["spot-sugatamii-kinukake-tenmangu", "stratigraphy-kinukake-tenmangu", ["modern-reconstruction"]],
      ["spot-oyamada-saigu", "stratigraphy-oyamada-saigu", ["ancient-state", "modern-reconstruction"]],
      ["spot-import-43d9c22c", "stratigraphy-asakura-joshinin", ["syncretism"]],
      ["spot-okitsumiya", "stratigraphy-shika-katsuma-okitsumiya", ["animism"]],
      ["spot-mitoma-watatsumi", "stratigraphy-mitoma-watatsumi", ["syncretism", "modern-reconstruction"]],
      ["spot-hatta-tenma-kifune", "stratigraphy-hatta-tenma-kifune", ["modern-reconstruction"]],
      ["spot-shita-hara-otoshigami", "stratigraphy-shitahara-otoshi", ["modern-reconstruction"]],
      ["spot-washio-daigongen", "stratigraphy-shitahara-washio-daigongen", ["syncretism"]],
      ["spot-morooka-hachimangu", "stratigraphy-morooka-hachimangu", ["modern-reconstruction"]],
      ["spot-kanenokuma-homan-gu", "stratigraphy-kanenokuma-homan-gu", ["modern-reconstruction"]],
      ["spot-ekoin-torodo", "stratigraphy-ekoin-torodo", ["syncretism", "modern-reconstruction"]],
      ["spot-soei-ji-najima-benzaiten", "stratigraphy-soei-ji-najima", ["syncretism", "modern-reconstruction"]],
      ["spot-koga-jinja", "stratigraphy-koga-jinja", ["modern-reconstruction"]],
      ["spot-aitaka-jinja", "stratigraphy-aitaka-jinja", ["syncretism", "modern-reconstruction"]],
      ["spot-oyamatsumi-jinja-taniyama", "stratigraphy-taniyama-oyamatsumi", ["modern-reconstruction"]],
      ["spot-kiyose-jinja", "stratigraphy-kiyose-jinja", ["modern-reconstruction"]],
      ["spot-tsubakuro-goryo", "stratigraphy-tsubakuro-goryo", ["modern-reconstruction"]],
      ["spot-wada-hachimangu", "stratigraphy-wada-hachimangu", ["syncretism", "modern-reconstruction"]],
      ["spot-okuma-goryo", "stratigraphy-okuma-goryo", ["syncretism", "modern-reconstruction"]],
      ["spot-kumanohara-jinja", "stratigraphy-karatsu-kumanohara-jinja", ["syncretism", "modern-reconstruction"]],
      ["spot-karatsu-nishiteramachi-temples", "stratigraphy-karatsu-nishiteramachi", ["syncretism", "modern-reconstruction"]],
      ["spot-aizenin-kagamiyama", "stratigraphy-kagamiyama-aizenin", ["syncretism", "modern-reconstruction"]],
      ["spot-import-25b5bc32", "stratigraphy-tomonoura-kogarasu-jinja", ["modern-reconstruction"]],
    ];

    for (const [spotId, expectedProfileId, expectedCodes] of independentWave2) {
      const spot = spots.find((s) => s.id === spotId)!;
      expect(resolveSpotStratigraphyProfile(spot)?.id, `${spotId} profile id`).toBe(expectedProfileId);
      expect(matchedCodesOf(spotId), `${spotId} strata`).toEqual([...expectedCodes]);
    }

    // 2 canonical Hisayama satellites intentionally remain on stratigraphy-ino-yamada-saigu
    for (const satId of ["spot-yamada-saigu", "spot-saniwa-jinja"]) {
      const spot = spots.find((s) => s.id === satId)!;
      expect(resolveSpotStratigraphyProfile(spot)?.id).toBe("stratigraphy-ino-yamada-saigu");
    }

    // 1 genuinely undocumented neighborhood shrine remains honestly unprofiled (Rule ④)
    const gosha = spots.find((s) => s.id === "spot-import-166598d0")!;
    expect(resolveSpotStratigraphyProfile(gosha)).toBeUndefined();
  });

  it("enforces Issue #82: non-shrine STRATUM vertical balance, Kofun/Mizuki L5 leak guards, and 13 authoritative Layer-2 non-shrine profiles", () => {
    const claimsById = buildClaimsByIdMap(claims);
    const matchedCodesOf = (spotId: string) => {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      return getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, { claimsById }).matchedLayers.map((l) => l.code);
    };

    // 1. Cross-era leak fixes (鍛冶職人集団 L5 leak on Zenichida; detached Kinukake Tenmangu residual L5 leak on Mizuki)
    expect(matchedCodesOf("spot-zenichida-kofun-cluster")).toEqual(["ancient-state"]);
    expect(matchedCodesOf("spot-mizuki-fortification")).toEqual(["ancient-state", "ritsuryo"]);

    // 2. 13 authoritative non-shrine Layer-2 profiles (early-vs-late flat balance across Yayoi, Kofun, castles, harbors, trade posts)
    const nonShrineChecks: ReadonlyArray<readonly [string, string, readonly string[]]> = [
      ["spot-entity-872826ac2b5728aa7095", "stratigraphy-mikumo-ihara-site", ["animism", "ancient-state"]],
      ["spot-itatuke-ruins", "stratigraphy-itatuke-ruins", ["animism"]],
      ["spot-nabatake-matsurokan", "stratigraphy-nabatake-site", ["animism"]],
      ["shinbaru-nuyama", "stratigraphy-shinbaru-nuyama-kofun", ["ancient-state"]],
      ["spot-funabaru-kofun", "stratigraphy-funabaru-kofun", ["ancient-state"]],
      ["spot-taniguchi-kofun", "stratigraphy-taniguchi-kofun", ["ancient-state"]],
      ["spot-kuri-sozui-kofun", "stratigraphy-kuri-sozui-kofun", ["ancient-state", "syncretism"]],
      ["spot-najima-castle-ruins", "stratigraphy-najima-castle-ruins", ["syncretism", "modern-reconstruction"]],
      ["spot-nagoya-castle-ruins", "stratigraphy-nagoya-castle-ruins", ["syncretism", "modern-reconstruction"]],
      ["spot-hagi-castle", "stratigraphy-hagi-castle-ruins", ["modern-reconstruction"]],
      ["spot-import-cb883a9c", "stratigraphy-fukuyama-castle", ["modern-reconstruction"]],
      ["spot-dejima-nagasaki", "stratigraphy-dejima-nagasaki", ["modern-reconstruction"]],
      ["spot-import-dcb38264", "stratigraphy-tomonoura-harbor", ["ancient-state", "syncretism", "modern-reconstruction"]],
    ];

    for (const [spotId, expectedProfileId, expectedCodes] of nonShrineChecks) {
      const spot = spots.find((s) => s.id === spotId)!;
      expect(resolveSpotStratigraphyProfile(spot)?.id, `${spotId} profile id`).toBe(expectedProfileId);
      expect(matchedCodesOf(spotId), `${spotId} strata`).toEqual([...expectedCodes]);
    }

    // 3. Modern peace memorials remain honestly outside STRATUM (handled by Surface Horizon / museum & infrastructure)
    expect(matchedCodesOf("spot-import-726e7d67")).toEqual([]);
    expect(matchedCodesOf("spot-import-0f006893")).toEqual([]);

    // 4. 7th-century Kogoishi numeric megalith count must never trigger prehistoric L1 animism
    expect(
      isClaimEvidenceExemptOrNegated(
        "高良山神籠石は確認延長約1.6km・巨石1,300余に及ぶ7世紀後半の列石遺構である。",
        "animism",
        "巨石1,300",
      ),
    ).toBe(true);
  });
});
