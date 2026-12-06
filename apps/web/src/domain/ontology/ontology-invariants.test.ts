import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

import publishedDataset from "@/data/published-review-dataset.json";
import { EntityTypeSchema } from "@/domain/knowledge/schema";
import { HistoricalNatureLabelSchema } from "@/domain/knowledge/source-evaluation";
import {
  SACRED_SITE_STRATIGRAPHY_PROFILES,
  isPrimarySiteForStratigraphy,
  resolveSpotStratigraphyProfile,
} from "@/domain/knowledge/stratigraphy-profiles";
import { canonicalKnowledgePackTopicMappings } from "@/domain/lens-packs/knowledge-registry";
import { LensEntityKindSchema, LensRelationFamilySchema } from "@/domain/lens-packs/schema";
import {
  SPOT_EPISTEMIC_NATURE_DEFINITIONS,
  mapSpotPresentation,
  resolveSpotEpistemicNature,
} from "@/domain/map/spot-presentation";
import { auditStratumGovernance } from "@/domain/review/stratum-governance";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumDetailReport,
  resolveNonStratumReason,
} from "@/domain/review/stratum-types";
import type { ReviewDataset } from "@/domain/review/types";
import { ADR_ONTOLOGY_INDEX } from "./adr-index";
import {
  CLAIM_ENTITY_TYPE_TO_LENS_KIND,
  CORE_ONTOLOGY_CONCEPTS,
  CORE_ONTOLOGY_LAYERS,
  FORBIDDEN_CONFLATIONS,
  HISTORICAL_NATURE_TO_SPOT_EPISTEMIC_NATURE,
  LENS_ENTITY_KIND_TO_CLAIM_TYPE,
  LENS_RELATION_FAMILY_TO_PRESENTATION,
  ORTHOGONAL_AXIS_SPECIFICATIONS,
  SANCTUARY_COMPLEXES,
  SITE_CATEGORY_META,
  SiteCategorySchema,
  inferSiteCategoryFromKindAndName,
  resolveSanctuaryComplexForSpot,
} from "./core-ontology";
import { auditDomainOntology } from "./ontology-audit";

const REPO_ROOT = path.resolve(__dirname, "../../../../..");
const DECISIONS_DIR = path.join(REPO_ROOT, "docs/decisions");

function collectExistingConceptFiles(): Set<string> {
  const existing = new Set<string>();
  for (const concept of CORE_ONTOLOGY_CONCEPTS) {
    if (fs.existsSync(path.join(REPO_ROOT, concept.sourceFile))) {
      existing.add(concept.sourceFile);
    }
  }
  for (const axis of ORTHOGONAL_AXIS_SPECIFICATIONS) {
    if (fs.existsSync(path.join(REPO_ROOT, axis.sourceFile))) {
      existing.add(axis.sourceFile);
    }
  }
  for (const axiom of FORBIDDEN_CONFLATIONS) {
    if (fs.existsSync(path.join(REPO_ROOT, axiom.enforcedBy))) {
      existing.add(axiom.enforcedBy);
    }
  }
  return existing;
}

describe("Domain Core Ontology Invariants (Ontology Lv.1 & Lv.2)", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const adrFilesOnDisk = fs
    .readdirSync(DECISIONS_DIR)
    .filter((name) => /^\d{4}-.*\.md$/.test(name))
    .sort();
  const existingRepoFiles = collectExistingConceptFiles();
  const packs = canonicalKnowledgePackTopicMappings.map((m) => m.pack);

  const report = auditDomainOntology({
    adrFilesOnDisk,
    existingRepoFiles,
    spots: dataset.atlas?.spots ?? [],
    claims: dataset.claims,
    packs,
    stratigraphyProfiles: SACRED_SITE_STRATIGRAPHY_PROFILES,
  });

  it("Invariant O1: 100% ADR parity — every docs/decisions/*.md file is mapped in ADR_ONTOLOGY_INDEX with no orphans or dead links", () => {
    expect(report.unindexedAdrFiles).toEqual([]);
    expect(report.missingAdrFiles).toEqual([]);
    expect(report.unmappedAdrConceptRefs).toEqual([]);
    expect(report.unknownConceptAdrRefs).toEqual([]);
    expect(report.unknownLayerRefs).toEqual([]);
    expect(ADR_ONTOLOGY_INDEX.length).toBeGreaterThanOrEqual(30);
  });

  it("Invariant O2: Zero dead documentation pointers — every concept, orthogonal axis, and axiom references an existing file", () => {
    expect(report.missingConceptSourceFiles).toEqual([]);

    for (const axis of ORTHOGONAL_AXIS_SPECIFICATIONS) {
      expect(
        existingRepoFiles.has(axis.sourceFile),
        `Axis "${axis.id}" references missing file ${axis.sourceFile}`,
      ).toBe(true);
      expect(axis.values.length).toBeGreaterThanOrEqual(2);
    }

    for (const axiom of FORBIDDEN_CONFLATIONS) {
      expect(
        existingRepoFiles.has(axiom.enforcedBy),
        `Forbidden conflation "${axiom.id}" references missing enforcer ${axiom.enforcedBy}`,
      ).toBe(true);
    }

    expect(fs.existsSync(path.join(REPO_ROOT, "docs/ontology.md"))).toBe(true);
  });

  it("Invariant O3: Principle 16 terminology orthogonality — deprecated ambiguous labels never leak into UI registries", () => {
    expect(report.ambiguousTerminologyViolations).toEqual([]);
  });

  it("Invariant O4: Total cross-layer crosswalks — EntityType, LensEntityKind, HistoricalNature, and LensRelationFamily are 100% covered", () => {
    for (const entityType of EntityTypeSchema.options) {
      const mapping = CLAIM_ENTITY_TYPE_TO_LENS_KIND[entityType];
      expect(mapping, `Missing crosswalk for EntityType "${entityType}"`).toBeDefined();
      if (mapping.exact) {
        const reverse = LENS_ENTITY_KIND_TO_CLAIM_TYPE[mapping.lensKind];
        expect(reverse.exact).toBe(true);
        expect(reverse.claimEntityType).toBe(entityType);
      }
    }

    for (const lensKind of LensEntityKindSchema.options) {
      const mapping = LENS_ENTITY_KIND_TO_CLAIM_TYPE[lensKind];
      expect(mapping, `Missing reverse crosswalk for LensEntityKind "${lensKind}"`).toBeDefined();
    }

    for (const nature of HistoricalNatureLabelSchema.options) {
      const mapped = HISTORICAL_NATURE_TO_SPOT_EPISTEMIC_NATURE[nature];
      expect(mapped.length).toBeGreaterThanOrEqual(1);
      for (const epistemicNature of mapped) {
        expect(SPOT_EPISTEMIC_NATURE_DEFINITIONS[epistemicNature]).toBeDefined();
      }
    }

    for (const family of LensRelationFamilySchema.options) {
      expect(LENS_RELATION_FAMILY_TO_PRESENTATION[family]).toBeDefined();
    }
  });

  it("Invariant O5: Zero raw English snake_case relation fallbacks across all 13 LensRelationFamily values and all live Lens Packs", () => {
    expect(report.untranslatedRelationFamilies).toEqual([]);
    expect(report.telemetry.lensPredicateStats.totalAssertions).toBeGreaterThan(0);
    expect(report.telemetry.lensPredicateStats.rawEnglishFallbackAssertions).toBe(0);
    expect(report.telemetry.lensPredicateStats.semanticLabelRate).toBe(100);
  });

  it("Invariant O6: Every ontology layer owns at least one registered core concept and ADR", () => {
    for (const layer of CORE_ONTOLOGY_LAYERS) {
      const conceptCount = CORE_ONTOLOGY_CONCEPTS.filter((c) => c.layer === layer.id).length;
      const adrCount = ADR_ONTOLOGY_INDEX.filter((a) => a.layer === layer.id).length;
      expect(conceptCount, `Layer "${layer.id}" has no concepts`).toBeGreaterThanOrEqual(1);
      expect(adrCount, `Layer "${layer.id}" has no ADRs`).toBeGreaterThanOrEqual(1);
    }
  });

  it("Invariant O7 (Ontology Lv.2): 100% explicit valid SiteCategory across all live Atlas spots and zero name-substring misclassifications", () => {
    expect(report.missingSiteCategorySpotIds).toEqual([]);
    expect(report.invalidSiteCategorySpots).toEqual([]);
    expect(report.telemetry.siteCategoryStats.explicitRate).toBe(100);

    for (const category of SiteCategorySchema.options) {
      expect(SITE_CATEGORY_META[category]).toBeDefined();
      expect(report.telemetry.siteCategoryStats.distribution[category]).toBeGreaterThanOrEqual(1);
    }

    const spotByName = (name: string) => {
      const found = dataset.atlas?.spots.find((s) => s.name === name);
      expect(found, `Expected live spot "${name}"`).toBeDefined();
      return found!;
    };

    // Real production misclassifications eliminated by Lv.2 SiteCategory SSOT
    expect(mapSpotPresentation(spotByName("福山城")).id).toBe("historic");
    expect(mapSpotPresentation(spotByName("福山駅")).id).toBe("other");
    expect(mapSpotPresentation(spotByName("山村別館")).id).toBe("other");
    expect(mapSpotPresentation(spotByName("いろは丸展示館")).id).toBe("museum");
    expect(mapSpotPresentation(spotByName("正一位五社大明神")).id).toBe("shrine");
    expect(mapSpotPresentation(spotByName("大聖院")).id).toBe("temple");
    expect(mapSpotPresentation(spotByName("宝満山 中宮跡")).id).toBe("temple");
    expect(mapSpotPresentation(spotByName("宝満神宮寺・根本山 宝満堂")).id).toBe("temple");
    expect(resolveSpotEpistemicNature(spotByName("宝満神宮寺・根本山 宝満堂"))).toBe("modern_religious");

    // 修験僧坊跡「西院谷・亀石坊跡（岩窟ホテル跡）」が「ホテル」部分一致で modern_infrastructure へ誤分類されないこと
    const saiindani = spotByName("西院谷・亀石坊跡（岩窟ホテル跡）");
    expect(saiindani.siteCategory).toBe("temple");
    expect(mapSpotPresentation(saiindani).id).toBe("temple");
    expect(resolveSpotEpistemicNature(saiindani)).not.toBe("modern_infrastructure");

    expect(inferSiteCategoryFromKindAndName("神社・山頂祭祀遺跡", "宝満宮 竈門神社（上宮）")).toBe("shrine");
    expect(inferSiteCategoryFromKindAndName("記念碑・文学遺跡", "香椎潟 万葉歌碑")).toBe("historic_site");
  });

  it("Invariant O8 (Ontology Lv.3): Composite SanctuaryComplex part_of integrity, O(1) lookup, Sumiyoshi primary parity, and zero under_investigation spots", () => {
    expect(report.sanctuaryComplexViolations).toEqual([]);
    expect(SANCTUARY_COMPLEXES.length).toBeGreaterThanOrEqual(12);
    expect(report.telemetry.sanctuaryComplexStats.totalMemberSpots).toBeGreaterThanOrEqual(40);

    // O(1) lookup resolves Mt. Homan Kamado Jinja Upper / Middle / Lower shrines to the same complex
    const homanJogu = resolveSanctuaryComplexForSpot("spot-kamado-jinja-jogu");
    const homanGegu = resolveSanctuaryComplexForSpot("spot-kamado-jinja-gegu");
    const homanChugu = resolveSanctuaryComplexForSpot("spot-homan-chugu-ato");
    expect(homanJogu?.complex.id).toBe("complex-homan-kamado");
    expect(homanGegu?.complex.id).toBe("complex-homan-kamado");
    expect(homanChugu?.complex.id).toBe("complex-homan-kamado");
    expect(homanJogu?.member.role).toBe("primary_precinct");
    expect(homanGegu?.member.role).toBe("sub_precinct");

    // 筑前国一宮 住吉神社 resolves as primary site for stratigraphy-sumiyoshi
    const sumiyoshiSpot = dataset.atlas?.spots.find((s) => s.id === "spot-sumiyoshi-hakata");
    expect(sumiyoshiSpot).toBeDefined();
    const sumiyoshiProfile = resolveSpotStratigraphyProfile(sumiyoshiSpot!);
    expect(sumiyoshiProfile?.id).toBe("stratigraphy-sumiyoshi");
    expect(isPrimarySiteForStratigraphy(sumiyoshiSpot!, sumiyoshiProfile!)).toBe(true);

    // Phase 1-A + ADR-0030 Criteria 7-8: Zero under_investigation spots remain across all live Atlas spots
    // (shrines grounded via Tier C folk-nature or later-legend references are intentionally separated outside layer counts, not ungrounded)
    const claimsById = buildClaimsByIdMap(dataset.claims);
    const underInvestigationSpotIds = (dataset.atlas?.spots ?? [])
      .filter((spot) => {
        const rep = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, { claimsById });
        if (rep.matchedCount > 0 || rep.hasTierCReference) return false;
        const prof = resolveSpotStratigraphyProfile(spot);
        return resolveNonStratumReason(spot, prof) === "under_investigation";
      })
      .map((s) => `${s.id} (${s.name})`);
    expect(underInvestigationSpotIds).toEqual([]);

    const stratumReport = auditStratumGovernance({
      spots: dataset.atlas?.spots ?? [],
      claims: dataset.claims,
    });
    expect(stratumReport.multiPrecinctPrimaryViolations).toEqual([]);
  });

  it("Auditor detects synthetic ontology drift (unindexed ADR, missing source file, unknown concept ref, missing/invalid siteCategory, dangling complex member)", () => {
    const synthetic = auditDomainOntology({
      adrFilesOnDisk: [...adrFilesOnDisk, "0099-unindexed-drift.md"],
      existingRepoFiles: new Set<string>(),
      spots: [
        {
          id: "spot-synthetic-missing-cat",
          name: "テスト神社",
          region: "テスト",
          kind: "神社",
          latitude: 33.5,
          longitude: 130.5,
          claimIds: [],
        },
        {
          id: "spot-synthetic-invalid-cat",
          name: "テスト寺院",
          region: "テスト",
          kind: "寺院",
          siteCategory: "not_a_category" as never,
          latitude: 33.5,
          longitude: 130.5,
          claimIds: [],
        },
      ],
      claims: [],
      packs: [],
      stratigraphyProfiles: [],
      sanctuaryComplexes: [
        {
          id: "complex-synthetic-bad",
          name: "テスト複合聖域",
          region: "テスト",
          primarySpotId: "spot-nonexistent-primary",
          summary: "テスト用",
          members: [
            { spotId: "spot-nonexistent-primary", role: "primary_precinct", roleLabel: "主座", shortName: "主座" },
            { spotId: "spot-nonexistent-sub", role: "sub_precinct", roleLabel: "下宮", shortName: "下宮" },
          ],
        },
      ],
      adrIndex: [
        ...ADR_ONTOLOGY_INDEX,
        {
          adrNumber: "ADR-0098",
          fileName: "0098-nonexistent.md",
          layer: "horizontal-lens",
          conceptIds: ["nonexistent-concept"],
          summary: "synthetic drift check",
        },
      ],
    });

    expect(synthetic.unindexedAdrFiles).toEqual(["0099-unindexed-drift.md"]);
    expect(synthetic.missingAdrFiles).toEqual(["0098-nonexistent.md"]);
    expect(synthetic.missingConceptSourceFiles.length).toBeGreaterThan(0);
    expect(synthetic.unmappedAdrConceptRefs).toEqual([
      { adrNumber: "ADR-0098", conceptId: "nonexistent-concept" },
    ]);
    expect(synthetic.missingSiteCategorySpotIds).toEqual(["spot-synthetic-missing-cat"]);
    expect(synthetic.invalidSiteCategorySpots).toEqual([
      { spotId: "spot-synthetic-invalid-cat", siteCategory: "not_a_category" },
    ]);
    expect(synthetic.sanctuaryComplexViolations.some((v) => v.kind === "dangling_spot_id")).toBe(true);
  });
});
