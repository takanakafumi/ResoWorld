import { describe, expect, it } from "vitest";
import {
  REGIONAL_COMPARISON_ENTRIES,
  SACRED_SITE_STRATIGRAPHY_PROFILES,
  isPrimarySiteForStratigraphy,
  resolveSpotStratigraphyProfile,
} from "./stratigraphy-profiles";
import {
  CHRONOLOGICAL_STRATA,
  getSpotStratumDetailReport,
  isClaimEraAlignedWithStratum,
  isClaimEvidenceExemptOrNegated,
  resolveNonStratumReason,
} from "../review/stratum-types";
import { resolveSpotEpistemicNature } from "../map/spot-presentation";
import type { ReviewAtlasSpot } from "../review/types";
import publishedDataset from "@/data/published-review-dataset.json";

/**
 * 祭祀景観・時代地層判定の不変原則（Knowledge Stratigraphy Invariants）CIガードテスト
 * 
 * 参照規程: knowledge-stratigraphy-invariants.md
 * 目的: 新規旅程・スポット・Claim追加時に、地層インフレやエンティティ汚染、
 *      未踏ロマンの過剰装飾が再発するのをCI段階で恒久的に遮断する。
 */
describe("Stratigraphy Invariants & Horizontal Rollout Guard (不変原則CIガード)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claimsById = new Map(
    publishedDataset.claims.map((c: any) => [c.id, c]),
  );

  describe("Principle 1: エンティティ厳格分離の原則 (Anti-Contamination Principle)", () => {
    it("prohibits bare generic shrine nouns in profile spotNames without qualifiers", () => {
      const bareGenericNouns = new Set([
        "八幡宮",
        "八幡神社",
        "大元神社",
        "沖津宮",
        "中津宮",
        "辺津宮",
        "一宮",
        "天満宮",
        "若宮",
        "若宮八幡宮",
        "祇園社",
      ]);

      for (const profile of SACRED_SITE_STRATIGRAPHY_PROFILES) {
        for (const name of profile.spotNames) {
          expect(
            bareGenericNouns.has(name),
            `Profile [${profile.id}] contains bare generic name "${name}". Qualify with region or shrine title.`,
          ).toBe(false);
        }
      }
    });

    it("prevents homonymous shrine profile contamination across regions", () => {
      // 1. 和白・大神神社（福岡市東区）が大和三輪山の大神神社プロファイルを吸い上げない
      const wajiroOmiwa = spots.find((s) => s.name === "和白・大神神社");
      if (wajiroOmiwa) {
        const profile = resolveSpotStratigraphyProfile(wajiroOmiwa);
        expect(profile?.id).not.toBe("stratigraphy-omiwa-jinja");
      }

      // 2. 宮島・大元神社（広島県）が宇佐・御許山大元神社プロファイルを吸い上げない
      const miyajimaOmoto = spots.find(
        (s) => s.id === "spot-import-93854014" || (s.name === "大元神社" && s.region === "広島県"),
      );
      if (miyajimaOmoto) {
        const profile = resolveSpotStratigraphyProfile(miyajimaOmoto);
        expect(profile?.id).not.toBe("stratigraphy-usa-omoto");
      }

      // 3. 志賀島 勝馬・沖津宮（福岡県）が宗像大社・沖ノ島沖津宮プロファイルを吸い上げない
      const shikaOkitsu = spots.find(
        (s) => s.name.includes("勝馬") && s.name.includes("沖津宮"),
      );
      if (shikaOkitsu) {
        const profile = resolveSpotStratigraphyProfile(shikaOkitsu);
        expect(profile?.id).not.toBe("stratigraphy-munakata-okinoshima");
      }
    });
  });

  describe("Principle 2: 文脈極性・除外判定の原則 (Context Polarity & Exemption Principle)", () => {
    it("inverts polarity for survival/exemption phrasing such as '神仏分離以前' or '神仏分離を免れ'", () => {
      const survivalPhrases = [
        "神仏分離以前の習合景観を色濃く残している",
        "明治の廃仏毀釈を免れ、現在も阿弥陀堂が境内に残る",
        "神仏分離を経ず、堂宇と社殿が一体として維持されている",
      ];

      for (const phrase of survivalPhrases) {
        const token = phrase.includes("廃仏毀釈") ? "廃仏毀釈" : "神仏分離";
        expect(
          isClaimEvidenceExemptOrNegated(phrase, "modern-reconstruction", token),
          `Phrase "${phrase}" should be recognized as exempt/negated from Layer 5`,
        ).toBe(true);
      }
    });

    it("prevents false-positive Layer 5 attribution from survival phrasing on Wada Hachimangu while verifying evidenced strata", () => {
      const wada = spots.find((s) => s.name.includes("和田八幡宮"));
      expect(wada).toBeDefined();

      const report = getSpotStratumDetailReport(wada!, CHRONOLOGICAL_STRATA, {
        claimsById,
      });

      const layerCodes = report.matchedLayers.map((l) => l.code);
      expect(layerCodes).toContain("syncretism");
      expect(layerCodes).not.toContain("ritsuryo");
      expect(layerCodes).not.toContain("modern-reconstruction");

      // 和田八幡宮: 年代未詳の「刻線の石」は L1 重みC、現行祭神名「応神天皇」は L2 重みC（層数外・参考）へ分離
      const l1 = report.details.find((d) => d.layer.code === "animism");
      expect(l1?.matched).toBe(false);
      expect(l1?.groundingTier).toBe("C_FOLK_NATURE_TRADITION");
      expect(l1?.referenceBasis?.matchedToken).toMatch(/刻線の石/);
      const l2 = report.details.find((d) => d.layer.code === "ancient-state");
      expect(l2?.matched).toBe(false);
      expect(l2?.groundingTier).toBe("C_LATER_LEGEND_TRADITION");

      // 「神仏分離以前」を根拠とする L5 偽陽性が発生していないことを意味的に保証
      const l5 = report.details.find((d) => d.layer.code === "modern-reconstruction");
      expect(l5?.matched).toBe(false);
      for (const detail of report.details.filter((d) => d.matched)) {
        expect(detail.basis?.matchedToken || detail.basis?.evidenceQuote).toBeTruthy();
      }
    });
  });

  describe("Principle 3: 保守的積層の原則 (Conservative Stratum Attribution / Issue #1)", () => {
    it("guarantees every stratified spot in the dataset backs all matched layers with valid objective evidence basis", () => {
      const stratifiedSpots = spots.filter((spot) => {
        const report = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, {
          claimsById,
        });
        return report.matchedCount >= 1;
      });

      expect(stratifiedSpots.length).toBeGreaterThanOrEqual(20);

      for (const spot of stratifiedSpots) {
        const report = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, {
          claimsById,
        });

        expect(report.matchedLayers).toHaveLength(report.matchedCount);
        for (const detail of report.details.filter((d) => d.matched)) {
          expect(
            detail.basis,
            `Spot "${spot.name}" matched layer "${detail.layer.code}" without valid evidence basis`,
          ).toBeDefined();
          expect(
            detail.basis?.matchedToken || detail.basis?.evidenceQuote,
            `Spot "${spot.name}" layer "${detail.layer.code}" lacks matched token or quote`,
          ).toBeTruthy();
        }
      }
    });

    it("verifies multi-layered integrity for core regional sanctuaries including Chikushi Shrine (Issue #1)", () => {
      // 筑紫神社: 原初境界峠祭祀（L1）、古代首長・記紀伝承（L2）、延喜式名神大社・続日本後紀（L3）、中世神仏習合・山城戦乱（L4）、近世福岡藩再興・粥占（L5）の全層貫通
      const chikushi = spots.find((s) => s.name === "筑紫神社");
      expect(chikushi).toBeDefined();

      const chikushiReport = getSpotStratumDetailReport(chikushi!, CHRONOLOGICAL_STRATA, {
        claimsById,
      });

      // 宗像・宇佐と並び、定義された全層（CHRONOLOGICAL_STRATA）を正当な根拠で充足していることを検証
      expect(chikushiReport.details.every((d) => d.matched)).toBe(true);
      expect(chikushiReport.matchedLayers.map((l) => l.code)).toEqual(
        expect.arrayContaining(["animism", "ancient-state", "ritsuryo", "syncretism", "modern-reconstruction"]),
      );
    });

    it("prevents ungrounded inflation (such as spurious Shikinaisha/ritsuryo attribution) on spots like Umi Hachimangu (Rule 21)", () => {
      const umi = spots.find((s) => s.id === "spot-umi-hachimangu");
      expect(umi).toBeDefined();
      expect(spots.filter((s) => s.name === "宇美八幡宮")).toHaveLength(1);

      const report = getSpotStratumDetailReport(umi!, CHRONOLOGICAL_STRATA, {
        claimsById,
      });
      const matchedCodes = report.matchedLayers.map((l) => l.code);

      // 1. 中世神木/森伝承（L1重みC・時代層外）と神功皇后後世社伝（L2重みC・時代層外）は参考枠へ分離され、
      //    中世薬師像/神仏習合（L4）が時代地層として正当に検出されること（ADR-0032: 祈り層 P1 側で自然依代を評価）
      expect(matchedCodes).toContain("syncretism");
      expect(matchedCodes).not.toContain("animism");
      const l1 = report.details.find((d) => d.layer.code === "animism");
      expect(l1?.matched).toBe(false);
      expect(l1?.groundingTier).toBe("C_FOLK_NATURE_TRADITION");
      const l2 = report.details.find((d) => d.layer.code === "ancient-state");
      expect(l2?.matched).toBe(false);
      expect(l2?.groundingTier).toBe("C_LATER_LEGEND_TRADITION");
      expect(l2?.referenceBasis?.matchedToken).toMatch(/神功皇后|応神天皇/);

      // 2. 式内社・官社ではないため、律令神祇層（ritsuryo）へキーワード等で不当に水増しされないこと
      expect(matchedCodes).not.toContain("ritsuryo");

      // 3. マッチした全層は正当な一次・二次根拠（basis）を持ち、空虚なキーワード飽和がないこと
      for (const detail of report.details.filter((d) => d.matched)) {
        expect(detail.basis).toBeDefined();
        expect(detail.basis?.matchedToken || detail.basis?.evidenceQuote).toBeTruthy();
      }
      // 4. 第5層（近世・近代再編）は検証済みの明治県社・大正11年天然記念物指定等の明示根拠に基づいて成立し、古代伝承のみでは水増ししないこと
      const modernDetail = report.details.find((d) => d.layer.code === "modern-reconstruction");
      expect(modernDetail?.matched).toBe(true);
      expect(["historical_source", "claim_observation"]).toContain(modernDetail?.basis?.kind);
      expect(modernDetail?.basis?.evidenceQuote).toMatch(/近代社格|大正11年|黒田/);
    });
  });

  describe("Principle 4: ロマン・伝承の階層化・重みづけ原則 (Folklore & Romance Grounding Principle)", () => {
    it("ensures all profiles separate claimedOrigin (Tier B-D) from attested records (Tier A-B)", () => {
      for (const profile of SACRED_SITE_STRATIGRAPHY_PROFILES) {
        expect(["B", "C", "D"]).toContain(profile.claimedOrigin.certaintyTier);
        expect(["A", "B"]).toContain(profile.oldestAttestedRecord.certaintyTier);
        expect(profile.oldestAttestedRecord.chronology.compilationEra).toBeDefined();
        expect(profile.oldestAttestedRecord.chronology.targetEra).toBeDefined();
      }
    });
  });

  describe("Principle 5: 主座と衛星スポットの地層二層分離原則 (Primary vs Satellite Decoupling Principle)", () => {
    it("requires every multi-spot profile to explicitly declare primarySpotIds or primarySpotId", () => {
      for (const profile of SACRED_SITE_STRATIGRAPHY_PROFILES) {
        const matchedSpots = spots.filter((s) => {
          const resolved = resolveSpotStratigraphyProfile(s);
          return resolved?.id === profile.id;
        });

        // 複数スポットが紐づく広域プロファイルは、必ず主座（primarySpotIds）を明示宣言しなければならない
        if (matchedSpots.length > 1) {
          const hasPrimaryDeclaration = Boolean(
            (profile.primarySpotIds && profile.primarySpotIds.length > 0) ||
              profile.primarySpotId,
          );
          expect(
            hasPrimaryDeclaration,
            `Profile [${profile.id}] matches ${matchedSpots.length} spots but does not declare primarySpotIds!`,
          ).toBe(true);
        }
      }
    });

    it("guarantees satellite spots do not inherit the primary site's full stratigraphy while maintaining context profile", () => {
      const SATELLITE_VERIFICATION_SUITE = [
        {
          name: "山田邑斎宮",
          primaryName: "伊野天照皇大神宮",
          coreLayers: ["ancient-state"],
          excludedLayers: ["ritsuryo"],
          profileId: "stratigraphy-ino-yamada-saigu",
        },
        {
          name: "審神者神社",
          primaryName: "伊野天照皇大神宮",
          coreLayers: ["modern-reconstruction"],
          excludedLayers: ["ritsuryo"],
          profileId: "stratigraphy-ino-yamada-saigu",
        },
        {
          name: "六所宮跡",
          primaryName: "伊野天照皇大神宮",
          coreLayers: ["modern-reconstruction"],
          excludedLayers: ["ritsuryo"],
          profileId: "stratigraphy-ino-yamada-saigu",
        },
        {
          name: "御許山・大元神社",
          primaryName: "宇佐神宮",
          coreLayers: ["animism"],
          excludedLayers: ["ritsuryo"],
          profileId: "stratigraphy-usa-omoto",
        },
        {
          name: "弥山山頂",
          primaryName: "厳島神社",
          coreLayers: ["animism", "syncretism"],
          excludedLayers: ["ritsuryo"],
          profileId: "stratigraphy-itsukushima-misen",
        },
        {
          name: "御山神社",
          primaryName: "厳島神社",
          coreLayers: ["animism"],
          excludedLayers: ["ritsuryo"],
          profileId: "stratigraphy-itsukushima-misen",
        },
        {
          name: "熊野磨崖仏",
          primaryName: "両子寺",
          coreLayers: ["syncretism"],
          excludedLayers: ["ritsuryo"],
          profileId: "stratigraphy-kunisaki-rokugo",
        },
      ] as const;

      for (const target of SATELLITE_VERIFICATION_SUITE) {
        const spot = spots.find((s) => s.name === target.name);
        expect(spot, `Spot "${target.name}" must exist in atlas`).toBeDefined();

        const profile = resolveSpotStratigraphyProfile(spot!);
        expect(
          profile?.id,
          `Spot "${target.name}" must resolve to profile "${target.profileId}"`,
        ).toBe(target.profileId);

        // 主座判定：衛星スポットは必ず isPrimary === false
        expect(
          isPrimarySiteForStratigraphy(spot!, profile!),
          `Spot "${target.name}" must NOT be primary for profile "${target.profileId}"`,
        ).toBe(false);

        // 地層判定：広域プロファイル（historical_source）を継承せず、自身の物証のみで成立すること
        const report = getSpotStratumDetailReport(spot!, CHRONOLOGICAL_STRATA, {
          claimsById,
        });
        const matchedCodes = report.matchedLayers.map((l) => l.code);

        expect(matchedCodes).toEqual(expect.arrayContaining([...target.coreLayers]));
        for (const excluded of target.excludedLayers) {
          expect(
            matchedCodes,
            `Satellite spot "${target.name}" must not inherit excluded layer "${excluded}"`,
          ).not.toContain(excluded);
        }
        for (const detail of report.details.filter((d) => d.matched)) {
          expect(
            detail.basis?.kind,
            `Satellite spot "${target.name}" layer "${detail.layer.code}" leaked primary profile historical_source`,
          ).not.toBe("historical_source");
          expect(detail.basis?.matchedToken || detail.basis?.evidenceQuote).toBeTruthy();
        }
        expect(
          report.matchedCount,
          `Satellite spot "${target.name}" must stay strictly decoupled from full-column saturation`,
        ).toBeLessThan(CHRONOLOGICAL_STRATA.length);
      }

      // 大聖院は厳島神社の衛星ではなく独立主座（stratigraphy-miyajima-daishoin）として E=2 のみ成立すること
      const daishoinSpot = spots.find((s) => s.name === "大聖院");
      expect(daishoinSpot, `Spot "大聖院" must exist in atlas`).toBeDefined();
      const daishoinProfile = resolveSpotStratigraphyProfile(daishoinSpot!);
      expect(daishoinProfile?.id).toBe("stratigraphy-miyajima-daishoin");
      expect(isPrimarySiteForStratigraphy(daishoinSpot!, daishoinProfile!)).toBe(true);
      const daishoinLayers = getSpotStratumDetailReport(daishoinSpot!, CHRONOLOGICAL_STRATA, {
        claimsById,
      }).matchedLayers.map((l) => l.code);
      expect(daishoinLayers).toEqual(["syncretism", "modern-reconstruction"]);
      for (const excluded of ["animism", "ancient-state", "ritsuryo"]) {
        expect(daishoinLayers).not.toContain(excluded);
      }
    });
  });

  describe("Principle 4: 歴史的性格（A/B/C/U）および形成動態モデルの宣言性・完全性 (ADR-0023 / Issue #32)", () => {
    it("requires 100% of stratigraphy profiles to explicitly declare both historicalNature and formationModel", () => {
      expect(SACRED_SITE_STRATIGRAPHY_PROFILES.length).toBeGreaterThanOrEqual(20);

      for (const profile of SACRED_SITE_STRATIGRAPHY_PROFILES) {
        expect(
          profile.historicalNature,
          `Profile [${profile.id}] must explicitly declare historicalNature (A/B/C/U)`,
        ).toBeDefined();

        expect(
          profile.formationModel,
          `Profile [${profile.id}] must explicitly declare formationModel (accumulated/conception_driven/reorganized/composite/undetermined)`,
        ).toBeDefined();
      }
    });

    it("verifies accurate historical nature and formation dynamics for key sacred archetypes", () => {
      // 1. Ancient Bedrock Continuity (宗像大社・大神神社・出雲大社・志賀海神社)
      const munakata = SACRED_SITE_STRATIGRAPHY_PROFILES.find((p) => p.id === "stratigraphy-munakata-okinoshima");
      expect(munakata?.historicalNature).toBe("A_BEDROCK_CONTINUITY");
      expect(munakata?.formationModel).toBe("accumulated");

      const miwa = SACRED_SITE_STRATIGRAPHY_PROFILES.find((p) => p.id === "stratigraphy-miwa-oomiwa");
      expect(miwa?.historicalNature).toBe("A_BEDROCK_CONTINUITY");
      expect(miwa?.formationModel).toBe("accumulated");

      // 2. Bedrock Candidate / Composite (太祖神社下宮・小山田斎宮・伊野天照皇大神宮)
      const taiso = SACRED_SITE_STRATIGRAPHY_PROFILES.find((p) => p.id === "stratigraphy-taiso-jinja");
      expect(taiso?.historicalNature).toBe("B_BEDROCK_CANDIDATE");
      expect(taiso?.formationModel).toBe("accumulated");

      const koseki = SACRED_SITE_STRATIGRAPHY_PROFILES.find((p) => p.id === "stratigraphy-koseki-miya");
      expect(koseki?.historicalNature).toBe("B_BEDROCK_CANDIDATE");
      expect(koseki?.formationModel).toBe("composite");

      // 3. Modern Conception-Driven Syncretism (宝満神宮寺)
      const homan = SACRED_SITE_STRATIGRAPHY_PROFILES.find((p) => p.id === "stratigraphy-homan-shinguji");
      expect(homan?.historicalNature).toBe("C_LATER_RECONSTITUTION");
      expect(homan?.formationModel).toBe("conception_driven");
      expect(homan?.formationAnalysis).toBeDefined();
      expect(homan?.formationAnalysis?.meaningOrigin).toBeDefined();
      expect(homan?.formationAnalysis?.ritualPracticeOrigin).toBeDefined();
    });
  });

  describe("Principle 5: 地域間比較と6観点分析の網羅性・客観性 (ADR-0022 / Issue #33)", () => {
    it("ensures all regional comparison entries contain at least 3 regions and complete 6-viewpoint analysis", () => {
      expect(REGIONAL_COMPARISON_ENTRIES.length).toBeGreaterThanOrEqual(6);

      for (const entry of REGIONAL_COMPARISON_ENTRIES) {
        expect(entry.id).toBeTruthy();
        expect(entry.title).toBeTruthy();
        expect(entry.regions.length).toBeGreaterThanOrEqual(3);

        // 6観点分析の完全性検証
        expect(entry.commonality.length).toBeGreaterThanOrEqual(20);
        expect(entry.difference.length).toBeGreaterThanOrEqual(20);
        expect(entry.chronology.length).toBeGreaterThanOrEqual(20);
        expect(entry.contactPossibility.length).toBeGreaterThanOrEqual(20);
        expect(entry.independence.length).toBeGreaterThanOrEqual(20);
        expect(entry.alternativeExplanation.length).toBeGreaterThanOrEqual(20);
      }
    });

    it("verifies Kasuya-Sue-Wakasugi integration with northern Kyushu and western Japan regional networks", () => {
      // 1. 古代生産・官衙回廊（須恵・春日・糸島・朝倉）
      const prodEntry = REGIONAL_COMPARISON_ENTRIES.find(
        (e) => e.id === "comp-ancient-production-administrative-corridors",
      );
      expect(prodEntry).toBeDefined();
      expect(prodEntry?.regions).toEqual(
        expect.arrayContaining([
          expect.stringContaining("粕屋・須恵"),
          expect.stringContaining("春日"),
          expect.stringContaining("糸島"),
          expect.stringContaining("朝倉"),
        ]),
      );
      expect(prodEntry?.difference).toContain("阿恵官衙");
      expect(prodEntry?.alternativeExplanation).toContain("須恵焼");

      // 2. 山岳神体山と現代宗教景観（若杉山・宝満山・両子山・弥山）
      const mountainEntry = REGIONAL_COMPARISON_ENTRIES.find(
        (e) => e.id === "comp-mountain-sanctuary-and-lowland-shrine",
      );
      expect(mountainEntry).toBeDefined();
      expect(mountainEntry?.regions).toEqual(
        expect.arrayContaining([
          expect.stringContaining("粕屋・若杉山"),
          expect.stringContaining("太宰府・宝満山"),
          expect.stringContaining("国東・両子山"),
          expect.stringContaining("安芸・弥山"),
        ]),
      );
      expect(mountainEntry?.difference).toContain("宝満神宮寺");
      expect(mountainEntry?.alternativeExplanation).toContain("1994年");
    });

    it("strictly separates museums and archives from modern religious landscapes (Issue #34)", () => {
      // 本番データセット内の全博物館・資料館が museum_archive として解決され、決して現代宗教景観と誤認されないこと
      const museumSpots = spots.filter(
        (s) =>
          s.kind.includes("博物館") ||
          s.kind.includes("資料館") ||
          s.name.includes("資料館") ||
          s.name.includes("博物館"),
      );
      expect(museumSpots.length).toBeGreaterThanOrEqual(4);

      for (const museum of museumSpots) {
        const reason = resolveNonStratumReason(museum);
        expect(
          reason,
          `Museum spot "${museum.name}" must be classified as "museum_archive", but got "${reason}"`,
        ).toBe("museum_archive");
      }
    });
  });

  describe("Principle 6: 近世都市神社・対外交易拠点の時代レンジ整合原則 (Early-Modern Guard)", () => {
    it("blocks early-modern-only claims from polluting ancient and medieval strata", () => {
      const earlyModernClaim = {
        id: "synthetic-early-modern",
        statement: "境内に少彦名命を祀る小祀や大楠・蛙岩があり、1625年の三社合祀再興後に奉納が重ねられた。",
        temporalScope: "historical_target",
        historicalTime: {
          kind: "named",
          label: "江戸時代〜近代（1625年〜1891年）",
          precision: "broad-range",
        },
      } as any;

      expect(isClaimEraAlignedWithStratum(earlyModernClaim, "animism")).toBe(false);
      expect(isClaimEraAlignedWithStratum(earlyModernClaim, "ancient-state")).toBe(false);
      expect(isClaimEraAlignedWithStratum(earlyModernClaim, "ritsuryo")).toBe(false);
      expect(isClaimEraAlignedWithStratum(earlyModernClaim, "syncretism")).toBe(false);
      expect(isClaimEraAlignedWithStratum(earlyModernClaim, "modern-reconstruction")).toBe(true);
    });

    it("classifies Nagasaki Suwa Shrine, Matsumori Tenmangu, Dejima, and Nagasaki Museum accurately without ancient layer inflation", () => {
      const suwa = spots.find((s) => s.id === "spot-suwa-shrine-nagasaki");
      const matsumori = spots.find((s) => s.id === "spot-matsumori-tenmangu");
      const dejima = spots.find((s) => s.id === "spot-dejima-nagasaki");
      const museum = spots.find((s) => s.id === "spot-nagasaki-museum");

      expect(suwa).toBeDefined();
      expect(matsumori).toBeDefined();
      expect(dejima).toBeDefined();
      expect(museum).toBeDefined();

      // 1. 長崎の近世都市神社は「古層伝承地」ではなく「後世再構成（性格C）」に分類されること
      expect(resolveSpotEpistemicNature(suwa!)).toBe("later_reconstitution");
      expect(resolveSpotEpistemicNature(matsumori!)).toBe("later_reconstitution");
      expect(resolveSpotEpistemicNature(museum!)).toBe("museum_archive");

      // 2. 地層判定が近世・近代層（modern-reconstruction）として成立し、少彦名命・大楠等の記述で古代〜中世層へ誤流入しないこと
      const excludedLegacyLayers = ["animism", "ancient-state", "ritsuryo", "syncretism"] as const;
      for (const spot of [suwa!, matsumori!, dejima!]) {
        const report = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, { claimsById });
        const matchedCodes = report.matchedLayers.map((l) => l.code);
        expect(matchedCodes).toContain("modern-reconstruction");
        for (const legacy of excludedLegacyLayers) {
          expect(matchedCodes, `${spot.name} leaked into ${legacy}`).not.toContain(legacy);
        }
      }
    });
  });
});
