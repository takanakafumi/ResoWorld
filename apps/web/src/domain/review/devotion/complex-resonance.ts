import {
  SANCTUARY_COMPLEXES,
  type PrecinctRole,
  type SanctuaryStance,
} from "../../ontology/sanctuary-complex";
import type { SpotStratumMembership, StratumCode } from "../stratum/model";
import type { ReviewAtlasSpot } from "../types";
import type { DevotionLayerCode, SpotDevotionMembership } from "./model";

export type MemberResonanceSummary = {
  spotId: string;
  shortName: string;
  role: PrecinctRole;
  roleLabel: string;
  stance: SanctuaryStance;
  eraCount: number;
  devotionCount: number;
  devotionCodes: readonly DevotionLayerCode[];
};

const STRATUM_CODE_ORDER: readonly StratumCode[] = [
  "animism",
  "ancient-state",
  "ritsuryo",
  "syncretism",
  "modern-reconstruction",
];

function sortStratumCodes(codes: ReadonlySet<StratumCode>): StratumCode[] {
  return STRATUM_CODE_ORDER.filter((code) => codes.has(code));
}

export type SanctuaryComplexResonanceSummary = {
  complexId: string;
  complexName: string;
  primarySpotId: string;
  primarySpotName: string;
  primaryEraCount: number;
  primaryDevotionCount: number;
  unionEraCount: number;
  unionEraCodes: readonly StratumCode[];
  landscapeEraCount: number;
  landscapeEraCodes: readonly StratumCode[];
  unionDevotionCount: number;
  unionDevotionCodes: readonly DevotionLayerCode[];
  totalMemberCount: number;
  innerCoreCount: number;
  functionalShrineCount: number;
  ritualLandmarkCount: number;
  historicContextCount: number;
  members: readonly MemberResonanceSummary[];
};

export type SpotSanctuaryResonance = {
  spotId: string;
  role: PrecinctRole;
  roleLabel: string;
  stance: SanctuaryStance;
  isPrimaryHub: boolean;
  isInnerCore: boolean;
  isFunctionalShrine: boolean;
  complex: SanctuaryComplexResonanceSummary;
};

export type SanctuaryComplexResonanceIndex = {
  bySpotId: ReadonlyMap<string, SpotSanctuaryResonance>;
  byComplexId: ReadonlyMap<string, SanctuaryComplexResonanceSummary>;
};

/**
 * 複合聖域群（SanctuaryComplex）の構成役割と各メンバーの時代層・祈り層から、
 * 本宮 ⇄ 奥宮・小宮・関連史跡の双方向共鳴インデックスを O(1) ルックアップ用に事前実体化する。
 * ※ 各スポット単体の E/P スコアは改変せず、ADR-0030 基準5（単一主座原則）との直交性を保つ。
 */
export function buildSanctuaryComplexResonanceIndex(
  spots: readonly ReviewAtlasSpot[],
  eraMemberships: ReadonlyMap<string, SpotStratumMembership>,
  devotionMemberships: ReadonlyMap<string, SpotDevotionMembership>,
): SanctuaryComplexResonanceIndex {
  const spotsById = new Map<string, ReviewAtlasSpot>();
  for (const spot of spots) {
    spotsById.set(spot.id, spot);
  }

  const bySpotId = new Map<string, SpotSanctuaryResonance>();
  const byComplexId = new Map<string, SanctuaryComplexResonanceSummary>();

  for (const complex of SANCTUARY_COMPLEXES) {
    const unionEraCodeSet = new Set<StratumCode>();
    const landscapeEraCodeSet = new Set<StratumCode>();
    const unionDevotionCodeSet = new Set<DevotionLayerCode>();
    const members: MemberResonanceSummary[] = [];
    let innerCoreCount = 0;
    let functionalShrineCount = 0;
    let ritualLandmarkCount = 0;
    let historicContextCount = 0;

    for (const spec of complex.members) {
      const eraMem = eraMemberships.get(spec.spotId);
      const devMem = devotionMemberships.get(spec.spotId);
      const eraCount = eraMem?.strataCount ?? 0;
      const devotionCount = devMem?.devotionCount ?? 0;
      const devotionCodes = (devMem?.layers ?? []).map((layer) => layer.code);

      if (spec.stance === "inner_core") innerCoreCount += 1;
      if (spec.stance === "functional_shrine") functionalShrineCount += 1;
      if (spec.stance === "ritual_landmark") ritualLandmarkCount += 1;
      if (spec.stance === "historic_context") historicContextCount += 1;

      for (const stratum of eraMem?.strata ?? []) {
        landscapeEraCodeSet.add(stratum.code);
      }

      if (spec.stance !== "historic_context") {
        for (const stratum of eraMem?.strata ?? []) {
          unionEraCodeSet.add(stratum.code);
        }
        for (const code of devotionCodes) {
          unionDevotionCodeSet.add(code);
        }
      }

      members.push({
        spotId: spec.spotId,
        shortName: spec.shortName,
        role: spec.role,
        roleLabel: spec.roleLabel,
        stance: spec.stance,
        eraCount,
        devotionCount,
        devotionCodes,
      });
    }

    const primaryMember = complex.members.find((m) => m.spotId === complex.primarySpotId);
    const primarySpotName =
      spotsById.get(complex.primarySpotId)?.name ?? primaryMember?.shortName ?? complex.name;
    const primaryEraCount = eraMemberships.get(complex.primarySpotId)?.strataCount ?? 0;
    const primaryDevotionCount = devotionMemberships.get(complex.primarySpotId)?.devotionCount ?? 0;
    const unionEraCodes = sortStratumCodes(unionEraCodeSet);
    const landscapeEraCodes = sortStratumCodes(landscapeEraCodeSet);
    const unionDevotionCodes = [...unionDevotionCodeSet];

    const summary: SanctuaryComplexResonanceSummary = {
      complexId: complex.id,
      complexName: complex.name,
      primarySpotId: complex.primarySpotId,
      primarySpotName,
      primaryEraCount,
      primaryDevotionCount,
      unionEraCount: unionEraCodes.length,
      unionEraCodes,
      landscapeEraCount: landscapeEraCodes.length,
      landscapeEraCodes,
      unionDevotionCount: unionDevotionCodes.length,
      unionDevotionCodes,
      totalMemberCount: members.length,
      innerCoreCount,
      functionalShrineCount,
      ritualLandmarkCount,
      historicContextCount,
      members,
    };

    byComplexId.set(complex.id, summary);

    for (const member of members) {
      bySpotId.set(member.spotId, {
        spotId: member.spotId,
        role: member.role,
        roleLabel: member.roleLabel,
        stance: member.stance,
        isPrimaryHub: member.stance === "primary_hub",
        isInnerCore: member.stance === "inner_core",
        isFunctionalShrine: member.stance === "functional_shrine",
        complex: summary,
      });
    }
  }

  return { bySpotId, byComplexId };
}
