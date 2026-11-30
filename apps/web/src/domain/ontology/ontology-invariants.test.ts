import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

import publishedDataset from "@/data/published-review-dataset.json";
import { EntityTypeSchema } from "@/domain/knowledge/schema";
import { HistoricalNatureLabelSchema } from "@/domain/knowledge/source-evaluation";
import { SACRED_SITE_STRATIGRAPHY_PROFILES } from "@/domain/knowledge/stratigraphy-profiles";
import { canonicalKnowledgePackTopicMappings } from "@/domain/lens-packs/knowledge-registry";
import { LensEntityKindSchema, LensRelationFamilySchema } from "@/domain/lens-packs/schema";
import { SPOT_EPISTEMIC_NATURE_DEFINITIONS } from "@/domain/map/spot-presentation";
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

describe("Domain Core Ontology Invariants (Ontology Lv.1)", () => {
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

  it("Auditor detects synthetic ontology drift (unindexed ADR, missing source file, unknown concept ref)", () => {
    const synthetic = auditDomainOntology({
      adrFilesOnDisk: [...adrFilesOnDisk, "0099-unindexed-drift.md"],
      existingRepoFiles: new Set<string>(),
      spots: [],
      claims: [],
      packs: [],
      stratigraphyProfiles: [],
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
  });
});
