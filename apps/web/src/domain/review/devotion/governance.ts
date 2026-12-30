import type { Claim } from "@/domain/knowledge/schema";
import { resolveSiteCategory } from "@/domain/ontology/site-category";
import { buildClaimsByIdMap } from "../stratum/model";
import type { ReviewAtlasSpot } from "../types";
import type { DevotionLayerCode } from "./model";
import { getSpotDevotionMemberships } from "./matcher";
import {
  BORROWED_MOTIF_PATTERNS,
  DEVOTION_EVIDENCE_RULES,
  isDevotionEvidenceExempt,
} from "./rules";

export type DevotionConceptionLeakViolation = {
  spotId: string;
  spotName: string;
  devotionCount: number;
};

export type DevotionIneligibleSpotViolation = {
  spotId: string;
  spotName: string;
  siteCategory: string;
  devotionCount: number;
};

export type DevotionRoutineSonshaViolation = {
  spotId: string;
  spotName: string;
  matchedToken: string;
  evidenceQuote: string;
};

export type DevotionUnsafeRegexViolation = {
  layerCode: DevotionLayerCode | "borrowed_motif";
  patternSource: string;
  sample: string;
  reason: string;
};

export type DevotionBorrowedMotifLeakViolation = {
  spotId: string;
  spotName: string;
  layerCode: DevotionLayerCode;
  matchedToken: string;
};

export type DevotionGovernanceReport = {
  conceptionLeakViolations: DevotionConceptionLeakViolation[];
  ineligibleSpotViolations: DevotionIneligibleSpotViolation[];
  routineSonshaP4Violations: DevotionRoutineSonshaViolation[];
  unsafeRegexViolations: DevotionUnsafeRegexViolation[];
  borrowedMotifLeakViolations: DevotionBorrowedMotifLeakViolation[];
};

const STATIC_REGEX_SAFETY_CASES: ReadonlyArray<{
  layerCode: DevotionLayerCode;
  sample: string;
  reason: string;
}> = [
  {
    layerCode: "nature_vessel",
    sample: "2023年に発見された線刻石棺墓",
    reason: "線刻石棺墓に誤一致する無境界の線刻石パターンが含まれています",
  },
  {
    layerCode: "nature_vessel",
    sample: "玄界灘の海岸沿いに広がる岩礁景観",
    reason: "一般海岸地形の裸の「岩礁」に誤一致する無境界パターンが含まれています",
  },
  {
    layerCode: "nature_vessel",
    sample: "鎮懐石八幡宮の境内案内板",
    reason: "社名・碑名のみの「鎮懐石」に誤一致する無境界パターンが含まれています",
  },
  {
    layerCode: "folk_ritual",
    sample: "明治42年に道祖神社ほか周辺9社を合祀",
    reason: "被合祀社名の「道祖神社」に誤一致する無境界の道祖神パターンが含まれています",
  },
  {
    layerCode: "folk_ritual",
    sample: "香椎宮頓宮境内の万葉歌碑",
    reason: "万葉歌碑のロケーション参照「頓宮」に誤一致する無境界パターンが含まれています",
  },
  {
    layerCode: "folk_ritual",
    sample: "境内の神楽殿を見学した",
    reason: "建物名称のみの「神楽殿」に誤一致する無境界の神楽パターンが含まれています",
  },
  {
    layerCode: "folk_ritual",
    sample: "山の神バス停から登山口へ向かう",
    reason: "バス停・地名のみの裸の「山の神」に誤一致する無境界パターンが含まれています",
  },
  {
    layerCode: "lord_sect",
    sample: "権現塚古墳（前方後円墳）",
    reason: "権現塚古墳に誤一致する無境界の権現パターンが含まれています",
  },
  {
    layerCode: "lord_sect",
    sample: "一般的な寺院の本堂を参拝した",
    reason: "一般寺院の裸の「本堂」に誤一致する無境界パターンが含まれています",
  },
  {
    layerCode: "lord_sect",
    sample: "建武3年の足利尊氏と菊池武敏の合戦",
    reason: "合戦史跡記述のみの「足利尊氏」に誤一致する無境界パターンが含まれています",
  },
  {
    layerCode: "state_public",
    sample: "明治期に村社に列格した地域神社",
    reason: "全国一律の明治期「村社」を P4（国家・公儀）に算入するパターンが含まれています",
  },
  {
    layerCode: "state_public",
    sample: "延喜式内社論社として比定される海浜古社",
    reason: "比定段階の「延喜式内社論社」を P4（国家・公儀）に算入する無境界の式内社パターンが含まれています",
  },
  {
    layerCode: "state_public",
    sample: "神功皇后が山頂で宝鏡を捧げて異国降伏を祈願したとする社伝",
    reason: "神功皇后伝承のみの「異国降伏を祈願」を P4（国家・公儀）に算入する無境界パターンが含まれています",
  },
  {
    layerCode: "folk_ritual",
    sample: "一般的な市場調査と商業開発の記録",
    reason: "一般商業記述に誤一致する無境界の市場パターンが含まれています",
  },
  {
    layerCode: "folk_ritual",
    sample: "水利権の行政手続きに関する記録",
    reason: "一般行政記述に誤一致する無境界の水利パターンが含まれています",
  },
  {
    layerCode: "narrative_memory",
    sample: "近世地誌『筑前国続風土記』に記される",
    reason: "江戸時代の『筑前国続風土記』に誤一致する風土記パターンが含まれています",
  },
  {
    layerCode: "narrative_memory",
    sample: "日本書紀に筑紫に大堤を築き水城を築造した",
    reason: "水城の筑紫築堤記事に誤一致する無境界の筑紫パターンが含まれています",
  },
  {
    layerCode: "narrative_memory",
    sample: "吉田松陰幽囚ノ旧宅を訪問した",
    reason: "旧宅訪問記のみの「吉田松陰」に誤一致する無境界パターンが含まれています",
  },
  {
    layerCode: "narrative_memory",
    sample: "創建時期や由緒伝承は未確認である",
    reason: "未確認記述に誤一致する無境界の裸「伝承」パターンが含まれています",
  },
  {
    layerCode: "nature_vessel",
    sample: "平野の集落にある鎮守の森と境内社叢",
    reason: "一般表現の「鎮守の森」「境内社叢」に誤一致する過広な自然パターンが含まれています",
  },
  {
    layerCode: "nature_vessel",
    sample: "松崎神社と老松神社の近現代の合祀記録",
    reason: "社名・地名に含まれる裸の「松」に誤一致するパターンが含まれています",
  },
  {
    layerCode: "narrative_memory",
    sample: "日露戦争の歴史背景を展示している資料館",
    reason: "世俗の戦争史解説に誤一致する無境界の「日露戦争」パターンが含まれています",
  },
];

/**
 * ADR-0032: 祈り層（P1〜P5）判定の純粋ガバナンス監査器。
 * 全スポット・全ルールを走査し、構想先行漏洩・対象外施設漏洩・村社P4水増し・危険正規表現・引用モチーフ混入を 0 件に保つ。
 */
export function auditDevotionGovernance(input: {
  spots: readonly ReviewAtlasSpot[];
  claims: readonly Claim[];
}): DevotionGovernanceReport {
  const claimsById = buildClaimsByIdMap(input.claims);
  const memberships = getSpotDevotionMemberships(input.spots, undefined, { claimsById });

  const conceptionLeakViolations: DevotionConceptionLeakViolation[] = [];
  const ineligibleSpotViolations: DevotionIneligibleSpotViolation[] = [];
  const routineSonshaP4Violations: DevotionRoutineSonshaViolation[] = [];
  const unsafeRegexViolations: DevotionUnsafeRegexViolation[] = [];
  const borrowedMotifLeakViolations: DevotionBorrowedMotifLeakViolation[] = [];

  for (const spot of input.spots) {
    const m = memberships.get(spot.id);
    if (!m) continue;
    const category = resolveSiteCategory(spot);

    if (m.isConceptionDrivenSuppressed && m.devotionCount > 0) {
      conceptionLeakViolations.push({
        spotId: spot.id,
        spotName: spot.name,
        devotionCount: m.devotionCount,
      });
    }

    if (
      (category === "museum" || category === "infrastructure" || category === "area_region") &&
      m.devotionCount > 0
    ) {
      ineligibleSpotViolations.push({
        spotId: spot.id,
        spotName: spot.name,
        siteCategory: category,
        devotionCount: m.devotionCount,
      });
    }

    for (const detail of m.details) {
      if (!detail.matched || !detail.basis) continue;
      if (detail.layer.code === "state_public") {
        if (
          /村社/.test(detail.basis.matchedToken) ||
          isDevotionEvidenceExempt(
            detail.basis.evidenceQuote,
            "state_public",
            detail.basis.matchedToken,
          )
        ) {
          routineSonshaP4Violations.push({
            spotId: spot.id,
            spotName: spot.name,
            matchedToken: detail.basis.matchedToken,
            evidenceQuote: detail.basis.evidenceQuote,
          });
        }
      }

      if (
        isDevotionEvidenceExempt(
          detail.basis.evidenceQuote,
          detail.layer.code,
          detail.basis.matchedToken,
        )
      ) {
        borrowedMotifLeakViolations.push({
          spotId: spot.id,
          spotName: spot.name,
          layerCode: detail.layer.code,
          matchedToken: detail.basis.matchedToken,
        });
      }
    }
  }

  for (const testCase of STATIC_REGEX_SAFETY_CASES) {
    for (const pattern of DEVOTION_EVIDENCE_RULES[testCase.layerCode]) {
      if (pattern.test(testCase.sample)) {
        unsafeRegexViolations.push({
          layerCode: testCase.layerCode,
          patternSource: pattern.source,
          sample: testCase.sample,
          reason: testCase.reason,
        });
      }
    }
  }

  for (const pattern of BORROWED_MOTIF_PATTERNS) {
    if (pattern.test("一般的な分類手法としての構想先行型")) {
      unsafeRegexViolations.push({
        layerCode: "borrowed_motif",
        patternSource: pattern.source,
        sample: "一般的な分類手法としての構想先行型",
        reason: "方法論説明の裸の「構想先行型」に誤一致しています",
      });
    }
    if (pattern.test("木片を用いた民間伝承")) {
      unsafeRegexViolations.push({
        layerCode: "borrowed_motif",
        patternSource: pattern.source,
        sample: "木片を用いた民間伝承",
        reason: "裸の「木片」に誤一致しています",
      });
    }
  }

  return {
    conceptionLeakViolations,
    ineligibleSpotViolations,
    routineSonshaP4Violations,
    unsafeRegexViolations,
    borrowedMotifLeakViolations,
  };
}
