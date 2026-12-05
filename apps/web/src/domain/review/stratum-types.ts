export {
  BASE_STRATA_DEFINITIONS,
  STRATUM_GROUNDING_TIER_META,
  buildClaimsByIdMap,
  formatStratumDepthSummary,
  type SpotStratumDetailReport,
  type SpotStratumLayerDetail,
  type SpotStratumMembership,
  type StratumClaimEvidence,
  type StratumCode,
  type StratumGroundingTier,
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
  L1_ANCIENT_TEXTUAL_PATTERNS,
  L1_FOLK_NATURE_REFERENCE_PATTERNS,
  NON_PREHISTORIC_L1_KIND_BLOCK_TOKENS,
  STRATUM_CALENDAR_YEAR_BOUNDS,
  STRATUM_EVIDENCE_RULES,
  classifyAnimismGroundingTier,
  isCalendarTimeWithinStratumBounds,
  isClaimEraAlignedWithStratum,
  isClaimEvidenceExemptOrNegated,
  isL1FolkNatureOnlyToken,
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
