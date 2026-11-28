export {
  BASE_STRATA_DEFINITIONS,
  buildClaimsByIdMap,
  formatStratumDepthSummary,
  type SpotStratumDetailReport,
  type SpotStratumLayerDetail,
  type SpotStratumMembership,
  type StratumClaimEvidence,
  type StratumCode,
  type StratumLayer,
  type StratumMatchBasis,
  type StratumMatchBasisKind,
  type StratumResolutionContext,
} from "./stratum/model";

export {
  AREA_KINDS,
  getSpotFieldObservationClaims,
  isSpotStratumEligible,
  resolveNonStratumReason,
  type NonStratumReason,
} from "./stratum/eligibility";

export {
  NON_PREHISTORIC_L1_KIND_BLOCK_TOKENS,
  STRATUM_CALENDAR_YEAR_BOUNDS,
  STRATUM_EVIDENCE_RULES,
  isCalendarTimeWithinStratumBounds,
  isClaimEraAlignedWithStratum,
  isClaimEvidenceExemptOrNegated,
  isNonPrehistoricSpotForL1Kind,
  isUmbrellaCrossSpotClaimForSpot,
} from "./stratum/rules";

export {
  CHRONOLOGICAL_STRATA,
  detectSpotStratumMatch,
  filterSpotsByStratum,
  getSpotStratumDetailReport,
  getSpotStratumMemberships,
  spotMatchesStratum,
} from "./stratum/matcher";
