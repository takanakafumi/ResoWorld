import {
  HISTORICAL_NATURE_META,
  type SacredSiteStratigraphyProfile,
} from "@/domain/knowledge/source-evaluation";
import type { Claim } from "@/domain/knowledge/schema";
import {
  LensRelationFamilySchema,
  type LensKnowledgePack,
} from "@/domain/lens-packs/schema";
import { getRelationMeta } from "@/domain/lenses/relation-presentation";
import { SPOT_EPISTEMIC_NATURE_DEFINITIONS } from "@/domain/map/spot-presentation";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import { ADR_ONTOLOGY_INDEX, type AdrOntologyEntry } from "./adr-index";
import {
  CORE_ONTOLOGY_CONCEPTS,
  CORE_ONTOLOGY_LAYERS,
  type OntologyConceptDefinition,
} from "./core-ontology";
import {
  SANCTUARY_COMPLEXES,
  SanctuaryComplexSchema,
  type SanctuaryComplex,
} from "./sanctuary-complex";
import {
  SiteCategorySchema,
  isValidSiteCategory,
  resolveSiteCategory,
  type SiteCategory,
} from "./site-category";

export type AmbiguousTerminologyViolation = {
  registry: "HISTORICAL_NATURE_META" | "SPOT_EPISTEMIC_NATURE_DEFINITIONS";
  key: string;
  field: "label" | "shortLabel" | "badge";
  value: string;
  forbiddenToken: string;
};

export type SanctuaryComplexViolation = {
  complexId: string;
  kind: "schema_invalid" | "dangling_spot_id" | "duplicate_spot_membership" | "duplicate_complex_id";
  detail: string;
};

export type OntologyVocabularyTelemetry = {
  siteCategoryStats: {
    totalSpots: number;
    explicitCount: number;
    explicitRate: number;
    distribution: Record<SiteCategory, number>;
  };
  sanctuaryComplexStats: {
    totalComplexes: number;
    totalMemberSpots: number;
  };
  spotKindStats: {
    totalSpots: number;
    uniqueKinds: number;
    englishMixedKinds: string[];
    topKinds: Array<{ kind: string; count: number }>;
  };
  lensPredicateStats: {
    totalPacks: number;
    totalAssertions: number;
    uniquePredicates: number;
    rawEnglishFallbackAssertions: number;
    semanticLabelRate: number;
  };
  claimPredicateStats: {
    totalClaims: number;
    uniquePredicates: number;
  };
  multiPrecinctStats: {
    totalProfiles: number;
    multiTargetSpotProfiles: number;
    totalLinkedTargetSpots: number;
  };
};

export type DomainOntologyAuditReport = {
  /** Hard structural governance violations (CI must keep all of these at 0) */
  unindexedAdrFiles: string[];
  missingAdrFiles: string[];
  missingConceptSourceFiles: Array<{ conceptId: string; sourceFile: string }>;
  unmappedAdrConceptRefs: Array<{ adrNumber: string; conceptId: string }>;
  unknownConceptAdrRefs: Array<{ conceptId: string; adrNumber: string }>;
  unknownLayerRefs: Array<{ source: "concept" | "adr"; id: string; layer: string }>;
  ambiguousTerminologyViolations: AmbiguousTerminologyViolation[];
  untranslatedRelationFamilies: string[];
  missingSiteCategorySpotIds: string[];
  invalidSiteCategorySpots: Array<{ spotId: string; siteCategory: string }>;
  sanctuaryComplexViolations: SanctuaryComplexViolation[];
  /** Empirical vocabulary maturity metrics */
  telemetry: OntologyVocabularyTelemetry;
};

export type DomainOntologyAuditInput = {
  adrFilesOnDisk: readonly string[];
  existingRepoFiles: ReadonlySet<string>;
  spots: readonly ReviewAtlasSpot[];
  claims: readonly Claim[];
  packs: readonly LensKnowledgePack[];
  stratigraphyProfiles: readonly SacredSiteStratigraphyProfile[];
  concepts?: readonly OntologyConceptDefinition[];
  adrIndex?: readonly AdrOntologyEntry[];
  sanctuaryComplexes?: readonly SanctuaryComplex[];
};

const FORBIDDEN_AMBIGUOUS_UI_TOKENS = ["古層候補"] as const;
const ENGLISH_ONLY_KIND_PATTERN = /^[A-Za-z][A-Za-z0-9 _/-]*$/;

/**
 * Pure domain ontology governance & empirical maturity auditor (Ontology Lv.1).
 * Verifies ADR/concept/file parity, Principle 16 terminology orthogonality,
 * relation-family totality, and measures vocabulary fragmentation across live data.
 */
export function auditDomainOntology(
  input: DomainOntologyAuditInput,
): DomainOntologyAuditReport {
  const concepts = input.concepts ?? CORE_ONTOLOGY_CONCEPTS;
  const adrIndex = input.adrIndex ?? ADR_ONTOLOGY_INDEX;

  const validLayerIds = new Set(CORE_ONTOLOGY_LAYERS.map((l) => l.id));
  const conceptIds = new Set(concepts.map((c) => c.id));
  const indexedAdrFiles = new Set(adrIndex.map((a) => a.fileName));
  const indexedAdrNumbers = new Set(adrIndex.map((a) => a.adrNumber));
  const diskAdrFiles = new Set(input.adrFilesOnDisk);

  const unindexedAdrFiles = input.adrFilesOnDisk
    .filter((fileName) => !indexedAdrFiles.has(fileName))
    .sort();
  const missingAdrFiles = adrIndex
    .map((entry) => entry.fileName)
    .filter((fileName) => !diskAdrFiles.has(fileName))
    .sort();

  const missingConceptSourceFiles: Array<{ conceptId: string; sourceFile: string }> = [];
  const unknownConceptAdrRefs: Array<{ conceptId: string; adrNumber: string }> = [];
  const unknownLayerRefs: Array<{ source: "concept" | "adr"; id: string; layer: string }> = [];

  for (const concept of concepts) {
    if (!validLayerIds.has(concept.layer)) {
      unknownLayerRefs.push({ source: "concept", id: concept.id, layer: concept.layer });
    }
    if (!input.existingRepoFiles.has(concept.sourceFile)) {
      missingConceptSourceFiles.push({
        conceptId: concept.id,
        sourceFile: concept.sourceFile,
      });
    }
    for (const adrNumber of concept.governingAdrs) {
      if (!indexedAdrNumbers.has(adrNumber)) {
        unknownConceptAdrRefs.push({ conceptId: concept.id, adrNumber });
      }
    }
  }

  const unmappedAdrConceptRefs: Array<{ adrNumber: string; conceptId: string }> = [];
  for (const entry of adrIndex) {
    if (!validLayerIds.has(entry.layer)) {
      unknownLayerRefs.push({ source: "adr", id: entry.adrNumber, layer: entry.layer });
    }
    for (const conceptId of entry.conceptIds) {
      if (!conceptIds.has(conceptId)) {
        unmappedAdrConceptRefs.push({ adrNumber: entry.adrNumber, conceptId });
      }
    }
  }

  const ambiguousTerminologyViolations: AmbiguousTerminologyViolation[] = [];
  for (const [key, meta] of Object.entries(HISTORICAL_NATURE_META)) {
    for (const token of FORBIDDEN_AMBIGUOUS_UI_TOKENS) {
      if (meta.label.includes(token)) {
        ambiguousTerminologyViolations.push({
          registry: "HISTORICAL_NATURE_META",
          key,
          field: "label",
          value: meta.label,
          forbiddenToken: token,
        });
      }
      if (meta.shortLabel.includes(token)) {
        ambiguousTerminologyViolations.push({
          registry: "HISTORICAL_NATURE_META",
          key,
          field: "shortLabel",
          value: meta.shortLabel,
          forbiddenToken: token,
        });
      }
    }
  }
  for (const [key, meta] of Object.entries(SPOT_EPISTEMIC_NATURE_DEFINITIONS)) {
    for (const token of FORBIDDEN_AMBIGUOUS_UI_TOKENS) {
      if (meta.label.includes(token)) {
        ambiguousTerminologyViolations.push({
          registry: "SPOT_EPISTEMIC_NATURE_DEFINITIONS",
          key,
          field: "label",
          value: meta.label,
          forbiddenToken: token,
        });
      }
      if (meta.badge.includes(token)) {
        ambiguousTerminologyViolations.push({
          registry: "SPOT_EPISTEMIC_NATURE_DEFINITIONS",
          key,
          field: "badge",
          value: meta.badge,
          forbiddenToken: token,
        });
      }
    }
  }

  const probePredicate = "ontology_unmapped_probe_predicate";
  const untranslatedRelationFamilies: string[] = [];
  for (const family of LensRelationFamilySchema.options) {
    const meta = getRelationMeta(probePredicate, family);
    if (meta.label === probePredicate.replace(/_/g, " ")) {
      untranslatedRelationFamilies.push(family);
    }
  }

  // Ontology Lv.2: SiteCategory governance & distribution
  const missingSiteCategorySpotIds: string[] = [];
  const invalidSiteCategorySpots: Array<{ spotId: string; siteCategory: string }> = [];
  const siteCategoryDistribution = Object.fromEntries(
    SiteCategorySchema.options.map((c) => [c, 0]),
  ) as Record<SiteCategory, number>;
  let explicitSiteCategoryCount = 0;

  const spotKindCounts = new Map<string, number>();
  for (const spot of input.spots) {
    spotKindCounts.set(spot.kind, (spotKindCounts.get(spot.kind) ?? 0) + 1);
    if (spot.siteCategory === undefined) {
      missingSiteCategorySpotIds.push(spot.id);
    } else if (!isValidSiteCategory(spot.siteCategory)) {
      invalidSiteCategorySpots.push({
        spotId: spot.id,
        siteCategory: String(spot.siteCategory),
      });
    } else {
      explicitSiteCategoryCount++;
    }
    const resolvedCategory = resolveSiteCategory(spot);
    siteCategoryDistribution[resolvedCategory]++;
  }
  const englishMixedKinds = [...spotKindCounts.keys()]
    .filter((k) => ENGLISH_ONLY_KIND_PATTERN.test(k.trim()))
    .sort();
  const topKinds = [...spotKindCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([kind, count]) => ({ kind, count }));

  const uniquePacks = new Map<string, LensKnowledgePack>();
  for (const pack of input.packs) {
    uniquePacks.set(pack.id, pack);
  }
  const lensPredicates = new Set<string>();
  let totalAssertions = 0;
  let rawEnglishFallbackAssertions = 0;
  for (const pack of uniquePacks.values()) {
    for (const assertion of pack.assertions) {
      totalAssertions++;
      lensPredicates.add(assertion.predicate);
      const meta = getRelationMeta(assertion.predicate, assertion.relationFamily);
      if (meta.label === assertion.predicate.replace(/_/g, " ")) {
        rawEnglishFallbackAssertions++;
      }
    }
  }

  const claimPredicates = new Set(input.claims.map((c) => c.predicate));

  let multiTargetSpotProfiles = 0;
  let totalLinkedTargetSpots = 0;
  for (const profile of input.stratigraphyProfiles) {
    const count = profile.targetSpotIds?.length ?? 0;
    totalLinkedTargetSpots += count;
    if (count >= 2) multiTargetSpotProfiles++;
  }

  // Ontology Lv.3: SanctuaryComplex part_of hierarchy integrity
  const sanctuaryComplexes = input.sanctuaryComplexes ?? SANCTUARY_COMPLEXES;
  const liveSpotIds = new Set(input.spots.map((s) => s.id));
  const sanctuaryComplexViolations: SanctuaryComplexViolation[] = [];
  const seenComplexIds = new Set<string>();
  const spotOwnerComplex = new Map<string, string>();
  let totalComplexMemberSpots = 0;

  for (const complex of sanctuaryComplexes) {
    if (seenComplexIds.has(complex.id)) {
      sanctuaryComplexViolations.push({
        complexId: complex.id,
        kind: "duplicate_complex_id",
        detail: `Duplicate SanctuaryComplex id: ${complex.id}`,
      });
    }
    seenComplexIds.add(complex.id);

    const parsedComplex = SanctuaryComplexSchema.safeParse(complex);
    if (!parsedComplex.success) {
      sanctuaryComplexViolations.push({
        complexId: complex.id,
        kind: "schema_invalid",
        detail: parsedComplex.error.issues.map((i) => i.message).join("; "),
      });
    }

    for (const member of complex.members) {
      totalComplexMemberSpots++;
      if (liveSpotIds.size > 0 && !liveSpotIds.has(member.spotId)) {
        sanctuaryComplexViolations.push({
          complexId: complex.id,
          kind: "dangling_spot_id",
          detail: `Member spotId "${member.spotId}" does not exist in live Atlas spots`,
        });
      }
      const existingOwner = spotOwnerComplex.get(member.spotId);
      if (existingOwner) {
        sanctuaryComplexViolations.push({
          complexId: complex.id,
          kind: "duplicate_spot_membership",
          detail: `Spot "${member.spotId}" belongs to multiple complexes: "${existingOwner}" and "${complex.id}"`,
        });
      } else {
        spotOwnerComplex.set(member.spotId, complex.id);
      }
    }
  }

  return {
    unindexedAdrFiles,
    missingAdrFiles,
    missingConceptSourceFiles,
    unmappedAdrConceptRefs,
    unknownConceptAdrRefs,
    unknownLayerRefs,
    ambiguousTerminologyViolations,
    untranslatedRelationFamilies,
    missingSiteCategorySpotIds,
    invalidSiteCategorySpots,
    sanctuaryComplexViolations,
    telemetry: {
      siteCategoryStats: {
        totalSpots: input.spots.length,
        explicitCount: explicitSiteCategoryCount,
        explicitRate:
          input.spots.length > 0
            ? Number(((explicitSiteCategoryCount / input.spots.length) * 100).toFixed(1))
            : 100,
        distribution: siteCategoryDistribution,
      },
      sanctuaryComplexStats: {
        totalComplexes: sanctuaryComplexes.length,
        totalMemberSpots: totalComplexMemberSpots,
      },
      spotKindStats: {
        totalSpots: input.spots.length,
        uniqueKinds: spotKindCounts.size,
        englishMixedKinds,
        topKinds,
      },
      lensPredicateStats: {
        totalPacks: uniquePacks.size,
        totalAssertions,
        uniquePredicates: lensPredicates.size,
        rawEnglishFallbackAssertions,
        semanticLabelRate:
          totalAssertions > 0
            ? Number((((totalAssertions - rawEnglishFallbackAssertions) / totalAssertions) * 100).toFixed(1))
            : 100,
      },
      claimPredicateStats: {
        totalClaims: input.claims.length,
        uniquePredicates: claimPredicates.size,
      },
      multiPrecinctStats: {
        totalProfiles: input.stratigraphyProfiles.length,
        multiTargetSpotProfiles,
        totalLinkedTargetSpots,
      },
    },
  };
}
