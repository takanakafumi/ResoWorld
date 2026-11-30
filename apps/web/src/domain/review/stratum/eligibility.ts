import type { Claim } from "../../knowledge/schema";
import { resolveSpotStratigraphyProfile } from "../../knowledge/stratigraphy-profiles";
import {
  AREA_KIND_TOKENS,
  SITE_CATEGORY_META,
  resolveSiteCategory,
} from "../../ontology/site-category";
import type { ReviewAtlasSpot } from "../types";
import type { StratumResolutionContext } from "./model";

export const AREA_KINDS: ReadonlySet<string> = AREA_KIND_TOKENS;

export type NonStratumReason =
  | "museum_archive" // 学術展示・ガイダンス拠点（博物館・資料館・研究施設）
  | "modern_conception_religious" // 現代宗教景観（性格C・構想先行型）
  | "modern_infrastructure" // 旅程・生活インフラ（駅・空港・ホテル・商業・道の駅等）
  | "scenic_landscape" // 自然景勝・展望地（海岸・展望地等の自然景観スポット）
  | "area_context" // 広域地域・地理コンテキスト（市町村・地方代表点）
  | "under_investigation"; // 判定保留・物証未登録

/**
 * 地層マッチ数0件（あるいは地層対象外）のスポットに対して、その理由の種別を客観的に解決する。
 * Ontology Lv.2: 自由文字列の正規表現推測を廃止し、プロファイルおよび `resolveSiteCategory` SSOT に一元化。
 */
export function resolveNonStratumReason(
  spot: ReviewAtlasSpot,
  profile?: ReturnType<typeof resolveSpotStratigraphyProfile>,
): NonStratumReason {
  // 1. プロファイルによる現代宗教景観（性格C・構想先行型）
  if (
    profile?.historicalNature === "C_LATER_RECONSTITUTION" &&
    profile?.formationModel === "conception_driven"
  ) {
    return "modern_conception_religious";
  }

  // 2. SiteCategory SSOT による決定論的分類（=== 一致のみ）
  const category = resolveSiteCategory(spot);
  const meta = SITE_CATEGORY_META[category];
  if (meta.nonStratumDefaultReason) {
    return meta.nonStratumDefaultReason;
  }

  // 3. その他・判定保留（歴史施設だが地層物証が未登録の地点）
  return "under_investigation";
}

/**
 * スポットが「古層祭祀の歴史的地層（Stratum L1〜L5）」の判定対象として適格であるかを判定する。
 * - 博物館・駅・飲食店・広域地域・現代構想先行型宗教景観（`stratumEligible === false`）は除外
 * - プロファイル側で現代新設構想先行型と認定された施設も除外
 */
export function isSpotStratumEligible(
  spot: ReviewAtlasSpot,
  profile?: ReturnType<typeof resolveSpotStratigraphyProfile>,
): boolean {
  const category = resolveSiteCategory(spot);
  if (!SITE_CATEGORY_META[category].stratumEligible) {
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
