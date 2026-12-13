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
import { lensLayoutArchetypeLabels } from "@/domain/lens-packs/registry/types";
import type { ReviewDataset } from "@/domain/review/types";
import { ADR_ONTOLOGY_INDEX } from "./adr-index";
import {
  CLAIM_ENTITY_TYPE_TO_LENS_KIND,
  CORE_ONTOLOGY_CONCEPTS,
  CORE_ONTOLOGY_LAYERS,
  FORBIDDEN_CONFLATIONS,
  HISTORICAL_NATURE_TO_SPOT_EPISTEMIC_NATURE,
  LENS_ENTITY_KIND_TO_CLAIM_TYPE,
  LENS_PERSPECTIVE_IDS,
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
    expect(homanJogu?.member.stance).toBe("primary_hub");
    expect(homanGegu?.member.role).toBe("sub_precinct");
    expect(homanGegu?.member.stance).toBe("functional_shrine");

    const itsukushimaHub = resolveSanctuaryComplexForSpot("spot-import-3048de44");
    expect(itsukushimaHub?.complex.members).toHaveLength(10);
    for (const c of SANCTUARY_COMPLEXES) {
      for (const m of c.members) {
        expect(["primary_hub", "inner_core", "functional_shrine", "ritual_landmark", "historic_context"]).toContain(
          m.stance,
        );
      }
    }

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
            { spotId: "spot-nonexistent-primary", role: "primary_precinct", stance: "primary_hub", roleLabel: "主座", shortName: "主座" },
            { spotId: "spot-nonexistent-sub", role: "sub_precinct", stance: "inner_core", roleLabel: "下宮", shortName: "下宮" },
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

  it("Invariant O9: Spec Hygiene & Doc-to-Code Parity across docs/README.md, ADR template, ontology.md, and axes", () => {
    const docsDir = path.join(REPO_ROOT, "docs");
    const readmePath = path.join(docsDir, "README.md");
    const templatePath = path.join(DECISIONS_DIR, "_template.md");
    const ontologyMdPath = path.join(docsDir, "ontology.md");

    expect(fs.existsSync(readmePath), "Missing docs/README.md spec index").toBe(true);
    expect(fs.existsSync(templatePath), "Missing docs/decisions/_template.md").toBe(true);

    const templateContent = fs.readFileSync(templatePath, "utf8");
    expect(templateContent).toContain("## Retires / Supersedes");
    expect(templateContent).toContain("## CI Guard");

    const readmeContent = fs.readFileSync(readmePath, "utf8");
    const linkMatches = [...readmeContent.matchAll(/\[[^\]]+\]\(([^)#\s]+)(?:#[^)\s]*)?\)/g)];
    expect(linkMatches.length).toBeGreaterThan(0);

    const linkedResolvedPaths = new Set<string>();
    for (const match of linkMatches) {
      const target = match[1];
      if (!target || target.startsWith("http://") || target.startsWith("https://")) continue;
      const resolved = path.resolve(docsDir, target);
      expect(fs.existsSync(resolved), `Broken relative link in docs/README.md: ${target}`).toBe(true);
      linkedResolvedPaths.add(resolved);
    }

    const collectMarkdownFiles = (dir: string): string[] => {
      const files: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (path.resolve(full) === path.resolve(DECISIONS_DIR)) continue;
          files.push(...collectMarkdownFiles(full));
        } else if (entry.name.endsWith(".md")) {
          files.push(full);
        }
      }
      return files;
    };

    const nonAdrDocs = collectMarkdownFiles(docsDir).filter(
      (docPath) => path.resolve(docPath) !== path.resolve(readmePath),
    );
    const orphanDocs = nonAdrDocs.filter((docPath) => !linkedResolvedPaths.has(path.resolve(docPath)));
    expect(
      orphanDocs.map((docPath) => path.relative(REPO_ROOT, docPath)),
      "All docs/*.md (outside docs/decisions/) must be indexed in docs/README.md",
    ).toEqual([]);

    const tier3Match = readmeContent.match(/## Tier 3:[^\n]*\n([\s\S]*?)(?:\n## |$)/);
    expect(tier3Match, "docs/README.md must declare a ## Tier 3: section").not.toBeNull();
    const tier3Links = [...tier3Match![1]!.matchAll(/\[[^\]]+\]\(([^)#\s]+\.md)(?:#[^)\s]*)?\)/g)].map(
      (m) => m[1]!,
    );
    expect(tier3Links.length).toBeGreaterThanOrEqual(7);
    for (const relTarget of tier3Links) {
      const absTarget = path.resolve(docsDir, relTarget);
      expect(fs.existsSync(absTarget), `Missing Tier 3 doc: ${relTarget}`).toBe(true);
      const docContent = fs.readFileSync(absTarget, "utf8");
      expect(
        docContent,
        `Tier 3 archive doc ${relTarget} must include "Document Status: Historical Archive" banner`,
      ).toContain("Document Status: Historical Archive");
    }

    const perspectiveCount = LENS_PERSPECTIVE_IDS.length;
    const archetypeCount = Object.keys(lensLayoutArchetypeLabels).length;
    const latestAdrNum = Math.max(
      ...ADR_ONTOLOGY_INDEX.map((entry) => Number.parseInt(entry.adrNumber.replace("ADR-", ""), 10)),
    );
    const latestAdrPadded = String(latestAdrNum).padStart(4, "0");

    const ontologyMd = fs.readFileSync(ontologyMdPath, "utf8");
    expect(ontologyMd).toContain(`${perspectiveCount}大LENS × ${archetypeCount}アーキタイプ`);
    expect(ontologyMd).toContain(`0001–${latestAdrPadded}`);
    expect(ontologyMd).not.toContain("6アーキタイプ");
    expect(ontologyMd).not.toContain("6型");

    const perspectiveAxis = ORTHOGONAL_AXIS_SPECIFICATIONS.find((axis) => axis.id === "lens-perspective");
    const archetypeAxis = ORTHOGONAL_AXIS_SPECIFICATIONS.find((axis) => axis.id === "lens-archetype");
    const horizontalLayer = CORE_ONTOLOGY_LAYERS.find((layer) => layer.id === "horizontal-lens");

    expect(perspectiveAxis?.jaLabel).toContain(`${perspectiveCount}大LENS`);
    expect(archetypeAxis?.jaLabel).toContain(`${archetypeCount}型`);
    expect(archetypeAxis?.jaLabel).not.toContain("6型");
    expect(archetypeAxis?.question).not.toContain("・地層");
    expect(horizontalLayer?.jaLabel).toContain(`${perspectiveCount}大LENS & ${archetypeCount}アーキタイプ`);
    expect(horizontalLayer?.summary).toContain(`${perspectiveCount}大観点`);
    expect(horizontalLayer?.summary).toContain(`${archetypeCount}認知アーキタイプ`);
    expect(horizontalLayer?.jaLabel).not.toContain("6アーキタイプ");
    expect(horizontalLayer?.summary).not.toContain("6アーキタイプ");
  });
});
