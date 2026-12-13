import type { Claim } from "@/domain/knowledge/schema";
import { resolveSpotStratigraphyProfile } from "@/domain/knowledge/stratigraphy-profiles";
import { resolveSanctuaryComplexForSpot } from "@/domain/ontology/sanctuary-complex";
import { resolveSiteCategory, type SiteCategory } from "@/domain/ontology/site-category";
import { detectSpotDevotionMembership } from "@/domain/review/devotion/matcher";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumDetailReport,
} from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot } from "@/domain/review/types";

import type {
  IngestSpatialClusterAdvisory,
  IngestSpotDiagnostic,
  TravelogueCompletenessReport,
} from "./ingest-travelogue-schema";

const ANCIENT_TEXTUAL_MENTION_PATTERN = /古事記|日本書紀|(?<!続)風土記|万葉集|続日本紀/;
const SPATIAL_CLUSTER_CATEGORIES = new Set<SiteCategory>([
  "shrine",
  "temple",
  "modern_religious",
  "historic_site",
]);
const SPATIAL_CLUSTER_THRESHOLD_METERS = 1600;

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

/**
 * 旅行記取り込み直後に二軸（時代層×祈り層）および複合聖域（SanctuaryComplex）の
 * 盲点・未結合候補を自動検知する診断レポートを構築する。
 */
export function buildTravelogueCompletenessReport(
  ingestedSpotIds: readonly string[],
  finalSpots: readonly ReviewAtlasSpot[],
  nextClaims: readonly Claim[],
): TravelogueCompletenessReport {
  const claimsById = buildClaimsByIdMap(nextClaims);
  const spotById = new Map(finalSpots.map((s) => [s.id, s]));
  const ingestedSpotIdSet = new Set(ingestedSpotIds);

  const spotDiagnostics: IngestSpotDiagnostic[] = [];
  const zeroDevotionSacredSpotIds: string[] = [];
  const zeroEraNonModernSpotIds: string[] = [];
  const ancientTextSuppressedSpotIds: string[] = [];
  const highDevotionShrinesMissingProfileIds: string[] = [];

  for (const spotId of ingestedSpotIds) {
    const spot = spotById.get(spotId);
    if (!spot) continue;

    const siteCategory = resolveSiteCategory(spot);
    const profile = resolveSpotStratigraphyProfile(spot);
    const complexMembership = resolveSanctuaryComplexForSpot(spot.id);
    const eraReport = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, { claimsById });
    const devotion = detectSpotDevotionMembership(spot, { claimsById }, eraReport.matchedCount);

    const eraLayers = eraReport.details
      .filter((d) => d.matched)
      .map((d) => ({
        code: d.layer.code,
        ...(d.groundingTier ? { groundingTier: d.groundingTier } : {}),
        ...(d.basis?.matchedToken ? { matchedToken: d.basis.matchedToken } : {}),
      }));
    const devotionLayers = devotion.details
      .filter((d) => d.matched)
      .map((d) => ({
        code: d.layer.code,
        ...(d.basis?.matchedToken ? { matchedToken: d.basis.matchedToken } : {}),
      }));

    spotDiagnostics.push({
      spotId: spot.id,
      spotName: spot.name,
      siteCategory,
      hasStratigraphyProfile: Boolean(profile),
      sanctuaryComplexId: complexMembership?.complex.id ?? null,
      eraLayers,
      devotionLayers,
    });

    const eraCodes = new Set(eraLayers.map((l) => l.code));

    if (
      (siteCategory === "shrine" || siteCategory === "temple" || eraCodes.has("syncretism")) &&
      devotion.devotionCount === 0 &&
      !devotion.isConceptionDrivenSuppressed
    ) {
      zeroDevotionSacredSpotIds.push(spot.id);
    }

    if (
      (siteCategory === "shrine" ||
        siteCategory === "temple" ||
        siteCategory === "archaeological_site" ||
        siteCategory === "historic_site") &&
      eraReport.matchedCount === 0
    ) {
      zeroEraNonModernSpotIds.push(spot.id);
    }

    if (!eraCodes.has("ancient-state")) {
      const candidateTexts: string[] = [];
      for (const cid of spot.claimIds ?? []) {
        const stmt = claimsById.get(cid)?.statement;
        if (stmt) candidateTexts.push(stmt);
      }
      if (profile?.oldestAttestedRecord.statement) {
        candidateTexts.push(profile.oldestAttestedRecord.statement);
      }
      const mentionsAncientText = candidateTexts.some((text) =>
        ANCIENT_TEXTUAL_MENTION_PATTERN.test(text.replace(/筑前国続風土記/g, "")),
      );
      if (mentionsAncientText) {
        ancientTextSuppressedSpotIds.push(spot.id);
      }
    }

    if (siteCategory === "shrine" && devotion.devotionCount >= 3 && !profile) {
      highDevotionShrinesMissingProfileIds.push(spot.id);
    }
  }

  const eligibleSpatialSpots = finalSpots.filter((s) =>
    SPATIAL_CLUSTER_CATEGORIES.has(resolveSiteCategory(s)),
  );
  const visitedSpatial = new Set<string>();
  const unclusteredSpatialGroups: IngestSpatialClusterAdvisory[] = [];

  for (const seed of eligibleSpatialSpots) {
    if (visitedSpatial.has(seed.id)) continue;
    visitedSpatial.add(seed.id);
    const queue: ReviewAtlasSpot[] = [seed];
    const component: ReviewAtlasSpot[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      component.push(current);
      for (const candidate of eligibleSpatialSpots) {
        if (visitedSpatial.has(candidate.id)) continue;
        if (
          haversineDistanceMeters(
            current.latitude,
            current.longitude,
            candidate.latitude,
            candidate.longitude,
          ) <= SPATIAL_CLUSTER_THRESHOLD_METERS
        ) {
          visitedSpatial.add(candidate.id);
          queue.push(candidate);
        }
      }
    }

    if (component.length < 2) continue;
    if (!component.some((s) => ingestedSpotIdSet.has(s.id))) continue;

    const complexIds = component.map(
      (s) => resolveSanctuaryComplexForSpot(s.id)?.complex.id ?? null,
    );
    const allSameNonNullComplex =
      complexIds[0] !== null && complexIds.every((id) => id === complexIds[0]);
    if (allSameNonNullComplex) continue;

    let maxPairwiseDistanceMeters = 0;
    for (let i = 0; i < component.length; i++) {
      for (let j = i + 1; j < component.length; j++) {
        const d = haversineDistanceMeters(
          component[i]!.latitude,
          component[i]!.longitude,
          component[j]!.latitude,
          component[j]!.longitude,
        );
        if (d > maxPairwiseDistanceMeters) maxPairwiseDistanceMeters = d;
      }
    }
    const roundedMax = Math.round(maxPairwiseDistanceMeters);
    unclusteredSpatialGroups.push({
      spotIds: component.map((s) => s.id),
      spotNames: component.map((s) => s.name),
      maxPairwiseDistanceMeters: roundedMax,
      reason: `半径${SPATIAL_CLUSTER_THRESHOLD_METERS}m以内に隣接する宗教・史跡スポット群（最大距離${roundedMax}m）が同一 SanctuaryComplex に未統合です（複合聖域または山域・城下圏統合の要否を確認）。`,
    });
  }

  return {
    spotDiagnostics,
    zeroDevotionSacredSpotIds,
    zeroEraNonModernSpotIds,
    ancientTextSuppressedSpotIds,
    highDevotionShrinesMissingProfileIds,
    unclusteredSpatialGroups,
  };
}
