export {
  DEVOTION_LAYERS,
  DevotionLayerCodeSchema,
  formatDevotionDepthSummary,
  type BorrowedMotifEvidence,
  type DeityAnchor,
  type DevotionLayerCode,
  type DevotionLayerDefinition,
  type DevotionMatchBasis,
  type DevotionMatchBasisKind,
  type SpotDevotionLayerDetail,
  type SpotDevotionMembership,
  type StratumAxis,
} from "./devotion/model";

export {
  BORROWED_MOTIF_PATTERNS,
  DEVOTION_EVIDENCE_RULES,
  isDevotionEvidenceExempt,
} from "./devotion/rules";

export {
  buildSanctuaryComplexResonanceIndex,
  type SanctuaryComplexResonanceIndex,
  type SanctuaryComplexResonanceSummary,
  type SpotSanctuaryResonance,
} from "./devotion/complex-resonance";

export {
  buildDevotionPatternProjection,
  detectSpotDevotionMembership,
  getSpotDevotionMemberships,
  isSpotDevotionEligible,
  type DevotionDepthBucket,
  type DevotionPatternProjection,
  type DevotionPatternSpot,
} from "./devotion/matcher";

export {
  DUAL_MATRIX_QUADRANT_ACCENT_COLORS,
  buildDualStratumMatrixProjection,
  classifyDualMatrixQuadrant,
  resolveDualMatrixFilterMeta,
  type DualMatrixCell,
  type DualMatrixComplexComparison,
  type DualMatrixComplexMember,
  type DualMatrixFilter,
  type DualMatrixFilterMeta,
  type DualMatrixQuadrant,
  type DualMatrixQuadrantId,
  type DualMatrixRegionId,
  type DualMatrixRegionSummary,
  type DualMatrixRow,
  type DualMatrixSpotEntry,
  type DualStratumMatrixProjection,
} from "./devotion/dual-matrix";

export {
  auditDevotionGovernance,
  type DevotionBorrowedMotifLeakViolation,
  type DevotionConceptionLeakViolation,
  type DevotionGovernanceReport,
  type DevotionIneligibleSpotViolation,
  type DevotionRoutineSonshaViolation,
  type DevotionUnsafeRegexViolation,
} from "./devotion/governance";
