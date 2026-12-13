import type { Claim } from "@/domain/knowledge/schema";
import type { SacredSiteStratigraphyProfile } from "@/domain/knowledge/source-evaluation";
import {
  SACRED_SITE_STRATIGRAPHY_PROFILES,
  isPrimarySiteForStratigraphy,
  resolveSpotStratigraphyProfile,
} from "@/domain/knowledge/stratigraphy-profiles";
import {
  CHRONOLOGICAL_STRATA,
  STRATUM_EVIDENCE_RULES,
  buildClaimsByIdMap,
  getSpotStratumMemberships,
  isCalendarTimeWithinStratumBounds,
  isL1FolkNatureOnlyToken,
  isL2LaterLegendOnlyToken,
  isNonPrehistoricSpotForL1Kind,
  isUmbrellaCrossSpotClaimForSpot,
  type StratumCode,
  type StratumLayer,
} from "./stratum-types";
import type { ReviewAtlasSpot } from "./types";

export {
  isCalendarTimeWithinStratumBounds,
  isNonPrehistoricSpotForL1Kind,
  isUmbrellaCrossSpotClaimForSpot,
};

export type CalendarYearViolation = {
  spotId: string;
  spotName: string;
  stratumCode: StratumCode;
  claimId: string;
  startYear: number;
  endYear: number;
  label?: string;
};

export type UmbrellaClaimBleedViolation = {
  spotId: string;
  spotName: string;
  stratumCode: StratumCode;
  claimId: string;
  claimKind: Claim["claimKind"];
  subjectName: string;
  placeCount: number;
  matchedToken: string;
};

export type KindMismatchViolation = {
  spotId: string;
  spotName: string;
  spotKind: string;
  stratumCode: StratumCode;
  reason: string;
};

export type UnsafeRegexRuleViolation = {
  stratumCode: StratumCode;
  field: "claimEvidencePatterns" | "archetypePatterns";
  patternSource: string;
  reason: string;
};

export type ArchetypeSubstringViolation = {
  spotId: string;
  spotName: string;
  spotKind: string;
  stratumCode: StratumCode;
  matchedToken: string;
};

export type MultiPrecinctPrimaryViolation = {
  profileId: string;
  spotIds: string[];
  spotNames: string[];
  maxDistanceMeters: number;
  reason: string;
};

export type CategoryCClaimedOriginAncientViolation = {
  spotId: string;
  spotName: string;
  profileId: string;
  stratumCode: StratumCode;
  matchedToken: string;
};

export type L1FolkNatureInflationViolation = {
  spotId: string;
  spotName: string;
  matchedToken: string;
  reason: string;
};

export type L2LaterLegendInflationViolation = {
  spotId: string;
  spotName: string;
  matchedToken: string;
  reason: string;
};

export type StratumGovernanceReport = {
  calendarYearViolations: CalendarYearViolation[];
  umbrellaClaimBleedViolations: UmbrellaClaimBleedViolation[];
  kindMismatchViolations: KindMismatchViolation[];
  unsafeRegexRuleViolations: UnsafeRegexRuleViolation[];
  archetypeSubstringViolations: ArchetypeSubstringViolation[];
  multiPrecinctPrimaryViolations: MultiPrecinctPrimaryViolation[];
  categoryCClaimedOriginAncientViolations: CategoryCClaimedOriginAncientViolation[];
  l1FolkNatureInflationViolations: L1FolkNatureInflationViolation[];
  l2LaterLegendInflationViolations: L2LaterLegendInflationViolation[];
};

export type StratumGovernanceAuditInput = {
  spots: readonly ReviewAtlasSpot[];
  claims: readonly Claim[];
  strata?: readonly StratumLayer[];
  rules?: typeof STRATUM_EVIDENCE_RULES;
  profiles?: readonly SacredSiteStratigraphyProfile[];
};

function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(a)));
}

function normalizePrecinctName(name: string): string {
  return name.replace(/[\s　・]/g, "").trim();
}

/**
 * ADR-0030: STRATUM 時代地層判定の純粋ガバナンス監査器。
 * 全スポット・プロファイル・ルール辞書を走査し、9カテゴリの構造的誤判定リスクを検出する。
 */
export function auditStratumGovernance(
  input: StratumGovernanceAuditInput,
): StratumGovernanceReport {
  const strata = input.strata ?? CHRONOLOGICAL_STRATA;
  const rules = input.rules ?? STRATUM_EVIDENCE_RULES;
  const profiles = input.profiles ?? SACRED_SITE_STRATIGRAPHY_PROFILES;
  const claimsById = buildClaimsByIdMap(input.claims);
  const memberships = getSpotStratumMemberships(input.spots, strata, { claimsById });

  const calendarYearViolations: CalendarYearViolation[] = [];
  const umbrellaClaimBleedViolations: UmbrellaClaimBleedViolation[] = [];
  const kindMismatchViolations: KindMismatchViolation[] = [];
  const unsafeRegexRuleViolations: UnsafeRegexRuleViolation[] = [];
  const archetypeSubstringViolations: ArchetypeSubstringViolation[] = [];
  const multiPrecinctPrimaryViolations: MultiPrecinctPrimaryViolation[] = [];
  const categoryCClaimedOriginAncientViolations: CategoryCClaimedOriginAncientViolation[] = [];
  const l1FolkNatureInflationViolations: L1FolkNatureInflationViolation[] = [];
  const l2LaterLegendInflationViolations: L2LaterLegendInflationViolation[] = [];

  // 1–3, 5, 7–9: スポット別判定根拠の監査
  for (const spot of input.spots) {
    const membership = memberships.get(spot.id);
    if (!membership?.details) continue;
    const spotProfile = resolveSpotStratigraphyProfile(spot);

    for (const detail of membership.details) {
      if (!detail.matched || !detail.basis) continue;
      const code = detail.layer.code;

      // (1) Calendar 年代レンジ整合監査
      if (detail.basis.claimId) {
        const claim = claimsById.get(detail.basis.claimId);
        if (claim?.historicalTime?.kind === "calendar") {
          const startYear = claim.historicalTime.startYear;
          const endYear = claim.historicalTime.endYear ?? startYear;
          if (!isCalendarTimeWithinStratumBounds(startYear, endYear, code)) {
            calendarYearViolations.push({
              spotId: spot.id,
              spotName: spot.name,
              stratumCode: code,
              claimId: claim.id,
              startYear,
              endYear,
              label: claim.historicalTime.label,
            });
          }
        }

        // (2) 広域まとめ Claim による他地点汚染監査
        if (claim && isUmbrellaCrossSpotClaimForSpot(claim, spot)) {
          umbrellaClaimBleedViolations.push({
            spotId: spot.id,
            spotName: spot.name,
            stratumCode: code,
            claimId: claim.id,
            claimKind: claim.claimKind,
            subjectName: claim.subject.name,
            placeCount: claim.places.length,
            matchedToken: detail.basis.matchedToken,
          });
        }
      }

      // (3) spot_kind による非先史遺構の L1 誤流入監査
      if (detail.basis.kind === "spot_kind") {
        if (code === "animism" && isNonPrehistoricSpotForL1Kind(spot)) {
          kindMismatchViolations.push({
            spotId: spot.id,
            spotName: spot.name,
            spotKind: spot.kind,
            stratumCode: code,
            reason: `非先史遺構（${spot.name} / ${spot.kind}）が spot_kind で L1 先史層へ誤分類`,
          });
        }
      }

      // (5) 名称・地域アーキタイプ部分一致による近世城郭・古代山城の L4 誤流入、および境内社 known_tradition による L3 継承監査
      if (
        detail.basis.kind === "known_tradition" &&
        detail.basis.evidenceQuote.includes("アーキタイプ") &&
        code === "syncretism" &&
        (spot.kind === "castle" || spot.kind.includes("古代山城"))
      ) {
        archetypeSubstringViolations.push({
          spotId: spot.id,
          spotName: spot.name,
          spotKind: spot.kind,
          stratumCode: code,
          matchedToken: detail.basis.matchedToken,
        });
      }
      if (
        detail.basis.kind === "known_tradition" &&
        code === "ritsuryo" &&
        (spot.kind.includes("境内社") || spot.name.includes("境内"))
      ) {
        archetypeSubstringViolations.push({
          spotId: spot.id,
          spotName: spot.name,
          spotKind: spot.kind,
          stratumCode: code,
          matchedToken: detail.basis.matchedToken,
        });
      }

      // (7) 史料カテゴリ C（近世縁起・現代掲示）による L1/L2 古層誤発火の監査
      if (
        (code === "animism" || code === "ancient-state") &&
        detail.basis.kind === "historical_source" &&
        detail.basis.sourceTitle === "由緒・社伝" &&
        spotProfile?.claimedOrigin.sourceCategory === "C"
      ) {
        categoryCClaimedOriginAncientViolations.push({
          spotId: spot.id,
          spotName: spot.name,
          profileId: spotProfile.id,
          stratumCode: code,
          matchedToken: detail.basis.matchedToken,
        });
      }

      // (8) ADR-0030 基準7: L1（animism）成立根拠が重みC（お潮井・神木/巨樹・霊石伝承等）のみで水増しされていないか監査
      if (code === "animism") {
        if (
          detail.groundingTier !== "A_ARCHAEOLOGICAL" &&
          detail.groundingTier !== "B_ANCIENT_TEXTUAL"
        ) {
          l1FolkNatureInflationViolations.push({
            spotId: spot.id,
            spotName: spot.name,
            matchedToken: detail.basis.matchedToken,
            reason: `L1成立スポットが重みA/B以外の groundingTier (${detail.groundingTier ?? "undefined"}) を保持しています`,
          });
        } else if (isL1FolkNatureOnlyToken(detail.basis.matchedToken)) {
          l1FolkNatureInflationViolations.push({
            spotId: spot.id,
            spotName: spot.name,
            matchedToken: detail.basis.matchedToken,
            reason: `重みC（民俗・後世自然伝承）トークン「${detail.basis.matchedToken}」のみで L1 が成立しています（層数外の参考枠へ分離してください）`,
          });
        }
      }

      // (9) ADR-0030 基準8: L2（ancient-state）成立根拠が重みC（神功皇后社伝・現行祭神名列挙等）のみで水増しされていないか監査
      if (code === "ancient-state") {
        if (
          detail.groundingTier !== "A_ARCHAEOLOGICAL" &&
          detail.groundingTier !== "B_ANCIENT_TEXTUAL"
        ) {
          l2LaterLegendInflationViolations.push({
            spotId: spot.id,
            spotName: spot.name,
            matchedToken: detail.basis.matchedToken,
            reason: `L2成立スポットが重みA/B以外の groundingTier (${detail.groundingTier ?? "undefined"}) を保持しています`,
          });
        } else if (isL2LaterLegendOnlyToken(detail.basis.matchedToken)) {
          l2LaterLegendInflationViolations.push({
            spotId: spot.id,
            spotName: spot.name,
            matchedToken: detail.basis.matchedToken,
            reason: `重みC（後世社伝・祭神伝承）トークン「${detail.basis.matchedToken}」のみで L2 が成立しています（層数外の参考枠へ分離してください）`,
          });
        }
      }
    }
  }

  // (6) 単一主座原則（ADR-0030 基準5）
  // 同一プロファイルが複数の実在スポット（上宮／下宮・奥宮／里宮、または同名重複スポット）に
  // 主座として同時適用されていないかを厳格に監査する（ゼロ許容）。
  for (const profile of profiles) {
    const matchedPrimaries = input.spots.filter((spot) =>
      isPrimarySiteForStratigraphy(spot, profile),
    );
    if (matchedPrimaries.length < 2) continue;

    const distinctNames = new Set(
      matchedPrimaries.map((s) => normalizePrecinctName(s.name)),
    );
    let maxDistanceMeters = 0;
    for (let i = 0; i < matchedPrimaries.length; i++) {
      for (let j = i + 1; j < matchedPrimaries.length; j++) {
        const a = matchedPrimaries[i]!;
        const b = matchedPrimaries[j]!;
        const d = haversineDistanceMeters(a.latitude, a.longitude, b.latitude, b.longitude);
        if (d > maxDistanceMeters) maxDistanceMeters = d;
      }
    }

    multiPrecinctPrimaryViolations.push({
      profileId: profile.id,
      spotIds: matchedPrimaries.map((s) => s.id),
      spotNames: matchedPrimaries.map((s) => s.name),
      maxDistanceMeters: Math.round(maxDistanceMeters),
      reason:
        distinctNames.size > 1
          ? `同一プロファイル(${profile.id})が複数名称の拠点(${matchedPrimaries.map((s) => s.name).join(" / ")})に主座適用されています。拠点別に独立プロファイルへ分離するか衛星扱いとしてください`
          : `同一プロファイル(${profile.id})が複数の実在スポット(${matchedPrimaries.map((s) => s.id).join(", ")})に重複主座適用されています`,
    });
  }

  // (4) ルール辞書の危険短語・無境界部分一致および L1/L2 重みC 混入の静的監査
  const animismRule = rules.animism;
  if (animismRule) {
    for (const pattern of animismRule.claimEvidencePatterns) {
      if (pattern.test("お潮井") || pattern.test("神木") || pattern.test("巨樹") || pattern.test("帆柱石")) {
        unsafeRegexRuleViolations.push({
          stratumCode: "animism",
          field: "claimEvidencePatterns",
          patternSource: pattern.source,
          reason: "重みC（お潮井・神木・巨樹・帆柱石）を L1 層数成立パターンへ直接含めることは禁止されています（L1_FOLK_NATURE_REFERENCE_PATTERNS へ分離）",
        });
      }
      if (pattern.test("自然の聖地")) {
        unsafeRegexRuleViolations.push({
          stratumCode: "animism",
          field: "claimEvidencePatterns",
          patternSource: pattern.source,
          reason: "曖昧な散文表現「自然の聖地」を L1 成立パターンへ含めることは禁止されています",
        });
      }
    }
    for (const pattern of animismRule.archetypePatterns) {
      if (pattern.test("玄海海中展望塔") || pattern.test("海中公園")) {
        unsafeRegexRuleViolations.push({
          stratumCode: "animism",
          field: "archetypePatterns",
          patternSource: pattern.source,
          reason: "現代の沿岸・観光施設名（「玄海海中展望塔」「海中公園」等）に誤一致する無境界の海中アーキタイプが含まれています",
        });
      }
    }
  }

  const ancientStateRule = rules["ancient-state"];
  if (ancientStateRule) {
    for (const pattern of ancientStateRule.claimEvidencePatterns) {
      if (pattern.test("筑前国続風土記")) {
        unsafeRegexRuleViolations.push({
          stratumCode: "ancient-state",
          field: "claimEvidencePatterns",
          patternSource: pattern.source,
          reason: "近世地誌「筑前国続風土記」に誤一致する無境界の風土記パターンが含まれています（(?<!続)風土記 を使用してください）",
        });
      }
      if (pattern.test("神功皇后") || pattern.test("応神天皇") || pattern.test("素戔嗚")) {
        unsafeRegexRuleViolations.push({
          stratumCode: "ancient-state",
          field: "claimEvidencePatterns",
          patternSource: pattern.source,
          reason: "重みC（神功皇后社伝・現行祭神名列挙）を L2 層数成立パターンへ直接含めることは禁止されています（L2_LATER_LEGEND_REFERENCE_PATTERNS へ分離）",
        });
      }
    }
  }

  const syncretismRule = rules.syncretism;
  if (syncretismRule) {
    if (syncretismRule.knownSpotTokens.includes("東行庵")) {
      unsafeRegexRuleViolations.push({
        stratumCode: "syncretism",
        field: "claimEvidencePatterns",
        patternSource: "knownSpotTokens:東行庵",
        reason: "幕末・明治創建の「東行庵」を L4（中世神仏習合）の knownSpotTokens に登録することは禁止されています",
      });
    }
    for (const pattern of syncretismRule.claimEvidencePatterns) {
      if (pattern.test("祇園山古墳")) {
        unsafeRegexRuleViolations.push({
          stratumCode: "syncretism",
          field: "claimEvidencePatterns",
          patternSource: pattern.source,
          reason: "「祇園山古墳」の地名に誤一致する無境界の祇園パターンが含まれています",
        });
      }
      if (pattern.test("古代山城") || pattern.test("福山城")) {
        unsafeRegexRuleViolations.push({
          stratumCode: "syncretism",
          field: "claimEvidencePatterns",
          patternSource: pattern.source,
          reason: "「古代山城」または「福山城」に誤一致する無境界の山城パターンが含まれています",
        });
      }
    }
    for (const pattern of syncretismRule.archetypePatterns) {
      if (pattern.test("福山城") || pattern.test("高良山古代山城")) {
        unsafeRegexRuleViolations.push({
          stratumCode: "syncretism",
          field: "archetypePatterns",
          patternSource: pattern.source,
          reason: "近世城郭・古代山城名称に誤一致する無境界の山城アーキタイプが含まれています",
        });
      }
    }
  }

  return {
    calendarYearViolations,
    umbrellaClaimBleedViolations,
    kindMismatchViolations,
    unsafeRegexRuleViolations,
    archetypeSubstringViolations,
    multiPrecinctPrimaryViolations,
    categoryCClaimedOriginAncientViolations,
    l1FolkNatureInflationViolations,
    l2LaterLegendInflationViolations,
  };
}
