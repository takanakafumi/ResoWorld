import type { Claim } from "../../knowledge/schema";
import { resolveSpotStratigraphyProfile } from "../../knowledge/stratigraphy-profiles";
import type { ReviewAtlasSpot } from "../types";
import type { StratumResolutionContext } from "./model";

/**
 * 博物館・駅・ホテル・飲食店等の現代ユーティリティ施設、および
 * 土地の歴史的連続性を持たない現代新設宗教景観（地層対象外 / Non-Stratum）
 */
const NON_STRATUM_KINDS = new Set([
  "station",
  "hotel",
  "restaurant",
  "bar",
  "cafe",
  "rest_house",
  "commercial_district",
  "museum",
  "博物館",
  "歴史資料館",
  "博物館・歴史資料館",
  "博物館・自然資料館",
  "地域市場・道の駅",
  "地域交流・道の駅",
  "生活圏・温泉",
  "温泉・入浴施設",
  "宿泊・温泉",
  "地域（行政区域）",
  "現代宗教景観",
  "現代宗教景観（構想先行型）",
  "寺院・宗教施設・現代宗教景観（構想先行型）",
  "新宗教施設",
  "民間霊場",
]);

export type NonStratumReason =
  | "museum_archive" // 学術展示・ガイダンス拠点（博物館・資料館・研究施設）
  | "modern_conception_religious" // 現代宗教景観（性格C・構想先行型）
  | "modern_infrastructure" // 旅程・生活インフラ（駅・空港・ホテル・商業・道の駅等）
  | "scenic_landscape" // 自然景勝・展望地（海岸・展望地等の自然景観スポット）
  | "area_context" // 広域地域・地理コンテキスト（市町村・地方代表点）
  | "under_investigation"; // 判定保留・物証未登録

const MUSEUM_ARCHIVE_KEYWORDS = [
  "博物館",
  "資料館",
  "展示室",
  "記念館",
  "祈念館",
  "museum",
  "体験学習館",
  "歴史館",
  "資料センター",
] as const;

export const AREA_KINDS = new Set([
  "地域（行政区域）",
  "地域・行政区域",
  "広域地域",
  "行政区域",
]);

const SCENIC_LANDSCAPE_KINDS = new Set([
  "海岸・景勝地",
  "展望地・自然",
  "自然景観",
]);

const INFRASTRUCTURE_KINDS = new Set([
  "station",
  "hotel",
  "restaurant",
  "bar",
  "cafe",
  "rest_house",
  "commercial_district",
  "地域市場・道の駅",
  "地域市場・観光拠点",
  "地域交流・道の駅",
  "生活圏・温泉",
  "温泉・入浴施設",
  "温泉街・観光拠点",
  "宿泊・温泉",
  "橋・交通インフラ",
]);

const INFRASTRUCTURE_KEYWORDS = [
  "駅",
  "空港",
  "港",
  "バスターミナル",
  "ホテル",
  "カフェ",
  "道の駅",
  "橋",
  "大橋",
  "市場",
  "PA",
  "SA",
  "サービスエリア",
  "パーキングエリア",
] as const;

/**
 * 地層マッチ数0件（あるいは地層対象外）のスポットに対して、その理由の種別を客観的に解決する。
 * 1. 現代宗教景観 (modern_conception_religious): 宝満神宮寺等の性格C・構想先行型
 * 2. 学術展示・ガイダンス拠点 (museum_archive): 須恵町歴史民俗資料館、甘木歴史資料館等の博物館・資料館
 * 3. 広域地域・地理コンテキスト (area_context): 広域代表点および「〜周辺」の広域登録点
 * 4. 旅程・生活インフラ (modern_infrastructure): 駅、ホテル、商業、道の駅等
 * 5. 自然景勝・展望地 (scenic_landscape): 古代〜近世祭祀物証を持たない自然海岸・展望地
 * 6. 判定保留・物証未登録 (under_investigation): その他
 */
export function resolveNonStratumReason(
  spot: ReviewAtlasSpot,
  profile?: ReturnType<typeof resolveSpotStratigraphyProfile>,
): NonStratumReason {
  // 1. 現代宗教景観（性格C・構想先行型）
  if (
    profile?.historicalNature === "C_LATER_RECONSTITUTION" &&
    profile?.formationModel === "conception_driven"
  ) {
    return "modern_conception_religious";
  }
  if (
    spot.kind.includes("現代宗教景観") ||
    spot.kind.includes("新宗教") ||
    spot.kind.includes("民間霊場")
  ) {
    return "modern_conception_religious";
  }

  // 2. 学術展示・ガイダンス拠点（博物館・資料館・祈念館）
  const isMuseumKind =
    spot.kind === "museum" ||
    spot.kind === "memorial" ||
    spot.kind.includes("博物館") ||
    spot.kind.includes("資料館") ||
    spot.kind.includes("記念館") ||
    spot.kind.includes("祈念館");

  const isMuseumName = MUSEUM_ARCHIVE_KEYWORDS.some((kw) =>
    spot.name.includes(kw),
  );

  if (isMuseumKind || isMuseumName) {
    return "museum_archive";
  }

  // 3. 広域地域・地理コンテキスト（明示的種別）
  if (AREA_KINDS.has(spot.kind)) {
    return "area_context";
  }

  // 4. 旅程・生活インフラ（商業地区「〜周辺」等はインフラ優先で判定）
  if (INFRASTRUCTURE_KINDS.has(spot.kind)) {
    return "modern_infrastructure";
  }
  const isInfraName = INFRASTRUCTURE_KEYWORDS.some((kw) =>
    spot.name.includes(kw),
  );
  if (isInfraName) {
    return "modern_infrastructure";
  }

  // 5. 「〜周辺」で登録された広域エリア点（商業地区以外）
  if (spot.name.endsWith("周辺")) {
    return "area_context";
  }

  // 6. 自然景勝・展望地（地層マッチ0件の自然地形スポット）
  if (SCENIC_LANDSCAPE_KINDS.has(spot.kind)) {
    return "scenic_landscape";
  }

  // 7. その他・判定保留
  return "under_investigation";
}

/**
 * スポットが「古層祭祀の歴史的地層（Stratum L1〜L5）」の判定対象として適格であるかを判定する。
 * - 博物館・駅・飲食店などのユーティリティ施設は除外
 * - 広域地域・地理コンテキストは除外
 * - 土地の歴史的連続性を持たない戦後〜現代の新設単立宗教施設（ラベルC・構想先行型・最古記録が現代）は除外
 */
export function isSpotStratumEligible(
  spot: ReviewAtlasSpot,
  profile?: ReturnType<typeof resolveSpotStratigraphyProfile>,
): boolean {
  if (
    NON_STRATUM_KINDS.has(spot.kind) ||
    AREA_KINDS.has(spot.kind) ||
    spot.name.endsWith("周辺") ||
    spot.kind.includes("現代宗教景観") ||
    spot.kind.includes("資料館") ||
    spot.kind.includes("博物館") ||
    spot.kind.includes("展示室") ||
    spot.name.includes("体験学習館") ||
    spot.name.includes("資料館") ||
    spot.name.includes("博物館") ||
    spot.name.includes("展示室") ||
    spot.name.includes("記念館") ||
    spot.name.includes("祈念館")
  ) {
    return false;
  }

  // 土地の歴史的連続性のない現代構想先行型施設（ラベルC）は地層対象外（Non-Stratum）
  if (profile) {
    if (
      profile.historicalNature === "C_LATER_RECONSTITUTION" &&
      profile.formationModel === "conception_driven"
    ) {
      const isModernOrigin =
        profile.oldestAttestedRecord.chronology?.targetEra?.includes("平成") ||
        profile.oldestAttestedRecord.chronology?.targetEra?.includes("現代") ||
        profile.oldestAttestedRecord.chronology?.targetEra?.includes("昭和") ||
        profile.oldestAttestedRecord.statement.includes("1994年") ||
        profile.oldestAttestedRecord.statement.includes("平成");
      if (isModernOrigin) {
        return false;
      }
    }
  }

  return true;
}

export function getSpotFieldObservationClaims(
  spot: ReviewAtlasSpot,
  context?: StratumResolutionContext,
): readonly Claim[] {
  if (!context?.claimsById || !spot.claimIds?.length) return [];
  const observations: Claim[] = [];
  for (const claimId of spot.claimIds) {
    const claim = context.claimsById.get(claimId);
    if (claim && claim.temporalScope === "field_observation") {
      observations.push(claim);
    }
  }
  return observations;
}

/**
 * ADR-0030: 構造化 calendar 年代（startYear / endYear）による地層別許容レンジの単一正本（SSOT）
 */
